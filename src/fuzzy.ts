/*
Copyright Ethan Rutherford

Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted, provided that the above
copyright notice and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES
WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF
MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR
ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES
WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN
ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF
OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.
*/

let whitespaceRegex = /^\s+$/
let nonWordRegex = /^[`~!@#$%^&*()\-=_+{}[\]\|\\;':",./<>?]+$/

enum SortKind {
	BestMatch = 0,
	InsertOrder,
}

interface MatchData {
	item: string
	original: string
	key: string
	score: number
	match: {
		index: number
		length: number
	}
}

// the default options, which will be used for any unset option
const DEFAULT_OPTIONS = {
	keySelector: (s: any) => s,
	threshold: 0.675,
	preserveCase: false,
	preserveSymbols: false,
	preserveWhitespace: false,
	returnMatchData: false,
	useDamerau: true,
	useSellers: false,
	sortBy: SortKind.BestMatch,
} as const

type Options = typeof DEFAULT_OPTIONS

interface Candidate {
	index: number
	keyIndex: number
	item: string
	normalized: {
		original: string
		normal: string[]
		map: number[]
	}
}

type Trie = {
	candidates: Candidate[]
	depth: number
	children: Record<string, Trie>
}

interface ScoreMethods {
	score: (
		term: string[],
		candidate: string[],
		rows: number[][],
		j: number,
	) => void
	getLength: (...values: number[]) => number
	shouldUpdateScore: (cur: number, min: number) => boolean
	shouldContinue: (
		node: Trie,
		_: number,
		term: string[],
		threshold: number,
		sValue: number,
		lastValue: number,
	) => boolean
	walkBack: (
		rows: number[][],
		scoreIndex: number,
	) => { index: number; length: number } | { start: number; end: number }
	compareItems: (
		a: {
			index: number
			score: number
			keyIndex: number
			match: { start: number }
			lengthDiff: number
		},
		b: {
			index: number
			score: number
			keyIndex: number
			match: { start: number }
			lengthDiff: number
		},
	) => number
}

function noop() {}

// return normalized string, with map included
function normalize(
	str: string,
	options: Options,
): {
	original: string
	normal: string[]
	map: number[]
} {
	const lower = options.preserveCase ? str : str.toLocaleLowerCase()

	// track transformations
	const normal = []
	const map = []
	let lastWasWhitespace = true
	let length = 0

	let graphemeList = lower.normalize("NFKD").split("")

	for (const grapheme of graphemeList) {
		whitespaceRegex.lastIndex = 0
		nonWordRegex.lastIndex = 0
		if (!options.preserveWhitespace && whitespaceRegex.test(grapheme)) {
			if (!lastWasWhitespace) {
				normal.push(" ")
				map.push(length)
				lastWasWhitespace = true
			}
		} else if (!options.preserveSymbols || !nonWordRegex.test(grapheme)) {
			normal.push(grapheme)
			map.push(length)
			lastWasWhitespace = false
		}

		length += grapheme.length
	}

	// add the end of the string
	map.push(str.length)

	while (normal[normal.length - 1] === " ") {
		normal.pop()
		map.pop()
	}

	return { original: str, normal, map }
}

// translates a match to the original string
function denormalizeMatchPosition(
	match: { start: number; end: number },
	map: number[],
) {
	return {
		index: map[match.start],
		length: map[match.end + 1] - map[match.start],
	}
}

// walks back up the matrix to find the match index and length
function walkBack(
	rows: number[][],
	scoreIndex: number,
): { index: number; length: number } | { start: number; end: number } {
	if (scoreIndex === 0) {
		return { index: 0, length: 0 }
	}

	let start = scoreIndex
	for (let i = rows.length - 2; i > 0 && start > 1; i--) {
		const row = rows[i]
		start = row[start] < row[start - 1] ? start : start - 1
	}

	return {
		start: start - 1,
		end: scoreIndex - 1,
	}
}

// walkback is a noop for non-sellers, but should still return an object
function noopWalkback(): { start: number; end: number } {
	return { start: 0, end: 0 }
}

const levUpdateScore = () => true
const sellersUpdateScore = (cur: number, min: number) => cur < min

function getLevScore(rows: number[][], length: number) {
	const lastRow = rows[rows.length - 1]
	const lastCell = lastRow[length - 1]
	const scoreLength = Math.max(rows.length, length)
	return {
		score: 1 - lastCell / (scoreLength - 1),
		scoreIndex: length - 1,
	}
}

function getSellersScore(rows: number[][], length: number) {
	// search term was empty string, return perfect score
	if (rows.length === 1) {
		return { score: 1, scoreIndex: 0 }
	}

	const lastRow = rows[rows.length - 1]
	let minValue = lastRow[0]
	let minIndex = 0
	for (let i = 1; i < length; i++) {
		const val = lastRow[i]

		if (val < minValue) {
			minValue = val
			minIndex = i
		}
	}

	return {
		score: 1 - minValue / (rows.length - 1),
		scoreIndex: minIndex,
	}
}

function initLevRows(rowCount: number, columnCount: number): number[][] {
	const rows = new Array<number[]>(rowCount)
	for (let i = 0; i < rowCount; i++) {
		rows[i] = new Array(columnCount)
		rows[i][0] = i
	}
	for (let i = 0; i < columnCount; i++) {
		rows[0][i] = i
	}

	return rows
}

function initSellersRows(rowCount: number, columnCount: number): number[][] {
	const rows = new Array<number[]>(rowCount)
	rows[0] = new Array(columnCount).fill(0)
	for (let i = 1; i < rowCount; i++) {
		rows[i] = new Array(columnCount)
		rows[i][0] = i
	}

	return rows
}

// the content of the innermost loop of levenshtein
function levCore(
	term: string[],
	candidate: string[],
	rows: number[][],
	i: number,
	j: number,
) {
	const rowA = rows[i]
	const rowB = rows[i + 1]

	const cost = term[i] === candidate[j] ? 0 : 1
	let m
	let min = rowB[j] + 1 // insertion
	if ((m = rowA[j + 1] + 1) < min) min = m // deletion
	if ((m = rowA[j] + cost) < min) min = m // substitution
	rowB[j + 1] = min
}

// runtime complexity: O(mn) where m and n are the lengths of term and candidate, respectively
// Note: this method only runs on a single column
function levenshtein(
	term: string[],
	candidate: string[],
	rows: number[][],
	j: number,
) {
	for (let i = 0; i < term.length; i++) {
		levCore(term, candidate, rows, i, j)
	}
}

// has all the runtime characteristics of the above, but punishes transpositions less,
// resulting in better tolerance to those types of typos
// Note: this method only runs on a single column
function damerauLevenshtein(
	term: string[],
	candidate: string[],
	rows: number[][],
	j: number,
) {
	// if j === 0, we can't check for transpositions,
	// so use normal levenshtein instead
	if (j === 0) {
		levenshtein(term, candidate, rows, j)
		return
	}

	// for i === 0, we also can't check for transpositions, so calculate
	// the first row using normal levenshtein as well
	if (term.length > 0) {
		levCore(term, candidate, rows, 0, j)
	}

	for (let i = 1; i < term.length; i++) {
		const rowA = rows[i - 1]
		const rowB = rows[i]
		const rowC = rows[i + 1]

		const cost = term[i] === candidate[j] ? 0 : 1
		let m
		// insertion
		let min = rowC[j] + 1
		// deletion
		if ((m = rowB[j + 1] + 1) < min) min = m
		// substitution
		if ((m = rowB[j] + cost) < min) min = m
		// transposition
		if (
			term[i] === candidate[j - 1] &&
			term[i - 1] === candidate[j] &&
			(m = rowA[j - 1] + cost) < min
		)
			min = m

		rowC[j + 1] = min
	}
}

// method for creating a trie from search candidates
// using a trie can significantly improve search time
function trieInsert(trie: Trie, string: string[], item: Candidate) {
	let walker = trie
	for (let i = 0; i < string.length; i++) {
		const char = string[i]

		// add child node if not already present
		if (walker.children[char] == null) {
			walker.children[char] = { children: {}, candidates: [], depth: 0 }
		}

		// log max depth of this subtree
		walker.depth = Math.max(walker.depth, string.length - i)

		// step into child node
		walker = walker.children[char]
	}

	walker.candidates.push(item)
}

// transforms a list of candidates into objects with normalized search keys,
// and inserts them into a trie
// the keySelector is used to pick strings from an object to search by
function createSearchTrie(
	trie: Trie,
	index: number,
	items: string[],
	options: Options,
) {
	function arrayWrap(item: unknown) {
		return item instanceof Array ? item : [item]
	}

	for (const item of items) {
		const candidates = arrayWrap(options.keySelector(item)).map(
			(key, keyIndex) => ({
				index,
				keyIndex,
				item,
				normalized: normalize(key, options),
			}),
		)

		index++

		for (const candidate of candidates) {
			trieInsert(trie, candidate.normalized.normal, candidate)
		}
	}
}

// scored item comparator
function compareItemsBestScore(
	a: {
		index: number
		score: number
		keyIndex: number
		match: { start: number }
		lengthDiff: number
	},
	b: {
		index: number
		score: number
		keyIndex: number
		match: { start: number }
		lengthDiff: number
	},
) {
	// highest priority is raw levenshtein score
	const scoreDiff = b.score - a.score
	if (scoreDiff !== 0) {
		return scoreDiff
	}

	// ties are broken by earlier match positions
	const matchPosDiff = a.match.start - b.match.start
	if (matchPosDiff !== 0) {
		return matchPosDiff
	}

	// prioritize earlier keys
	const keyIndexDiff = a.keyIndex - b.keyIndex
	if (keyIndexDiff !== 0) {
		return keyIndexDiff
	}

	// lastly, break ties by preferring the closer length match
	const lengthDiff = a.lengthDiff - b.lengthDiff
	if (lengthDiff !== 0) {
		return lengthDiff
	}

	// if all else fails, resort to insertion order
	return compareItemsInsertOrder(a, b)
}

function compareItemsInsertOrder(a: { index: number }, b: { index: number }) {
	return a.index - b.index
}

function getCompareFunc(sortBy: SortKind) {
	switch (sortBy) {
		default:
			console.error(`unknown sortBy method ${sortBy}, using default instead`)
		case SortKind.BestMatch:
			return compareItemsBestScore
		case SortKind.InsertOrder:
			return compareItemsInsertOrder
	}
}

interface ScoredItem {
	item: string
	normalized: {
		original: string
		normal: string[]
		map: number[]
	}
	score: number
	match: any
	index: number
	keyIndex: number
	lengthDiff: number
}

// dedupes and adds results to the results list/map
function addResult(
	results: ScoredItem[],
	resultMap: Record<number, number>,
	candidate: Candidate,
	score: number,
	match: { start: number; end: number } | { index: number; length: number },
	lengthDiff: number,
	compareItems: (a: ScoredItem, b: ScoredItem) => number,
) {
	const scoredItem = {
		item: candidate.item,
		normalized: candidate.normalized,
		score,
		match,
		index: candidate.index,
		keyIndex: candidate.keyIndex,
		lengthDiff,
	}

	if (resultMap[candidate.index] == null) {
		resultMap[candidate.index] = results.length
		results.push(scoredItem)
	} else if (
		compareItems(scoredItem, results[resultMap[candidate.index]]) < 0
	) {
		results[resultMap[candidate.index]] = scoredItem
	}
}

const getLevLength = Math.max
const getSellersLength = (termLength: number) => termLength

// skip any subtrees for which it is impossible to score >= threshold
function levShouldContinue(
	node: Trie,
	pos: number,
	term: string[],
	threshold: number,
	sValue: number,
) {
	// earliest point (length) at which sValue could return to 0
	const p1 = pos + sValue
	// point (length) at which string lengths would match
	const p2 = Math.min(term.length, pos + node.depth + 1)

	// the best score possible is the string which minimizes the value
	// max(sValue, strLenDiff), which is always halfway between p1 and p2
	const length = Math.ceil((p1 + p2) / 2)
	const bestPossibleValue = length - p2
	return 1 - bestPossibleValue / length >= threshold
}

function sellersShouldContinue(
	node: Trie,
	_: number,
	term: string[],
	threshold: number,
	sValue: number,
	lastValue: number,
) {
	const bestPossibleValue = Math.min(sValue, lastValue - (node.depth + 1))
	return 1 - bestPossibleValue / term.length >= threshold
}

// (pseudo) recursively walk the trie
function searchRecurse(
	trie: Trie,
	term: string[],
	scoreMethods: ScoreMethods,
	rows: number[][],
	results: ScoredItem[],
	resultMap: Record<string, number>,
	options: Options,
) {
	const stack: [Trie, number, string, number, number][] = []
	for (const key in trie.children) {
		const node = trie.children[key]
		stack.push([node, 1, key, 0, term.length])
	}

	const acc = new Array(trie.depth)
	while (stack.length !== 0) {
		const [node, len, char, si, sv] = stack.pop()!
		acc[len - 1] = char

		// build rows
		scoreMethods.score(term, acc, rows, len - 1)

		// track best score and position
		const lastIndex = len
		const lastValue = rows[rows.length - 1][lastIndex]
		let sIndex = si,
			sValue = sv
		if (scoreMethods.shouldUpdateScore(lastValue, sv)) {
			sIndex = lastIndex
			sValue = lastValue
		}

		// insert results
		if (node.candidates.length > 0) {
			const length = scoreMethods.getLength(term.length, len)
			const score = 1 - sValue / length

			if (score >= options.threshold) {
				const match = walkBack(rows, sIndex)
				const lengthDiff = Math.abs(len - term.length)

				for (const candidate of node.candidates) {
					addResult(
						results,
						resultMap,
						candidate,
						score,
						match,
						lengthDiff,
						scoreMethods.compareItems,
					)
				}
			}
		}

		// recurse for children
		for (const key in node.children) {
			const child = node.children[key]

			if (
				scoreMethods.shouldContinue(
					child,
					len,
					term,
					options.threshold,
					sValue,
					lastValue,
				)
			) {
				stack.push([child, len + 1, key, sIndex, sValue])
			}
		}
	}
}

// the core match finder: returns a sorted, filtered list of matches
// this does not normalize input, requiring users to normalize themselves
function searchCore(term: string[], trie: Trie, options: Options): string[] {
	const initMethod = options.useSellers ? initSellersRows : initLevRows
	const scoreMethods: ScoreMethods = {
		score: options.useDamerau ? damerauLevenshtein : levenshtein,
		getLength: options.useSellers ? getSellersLength : getLevLength,
		shouldUpdateScore: options.useSellers ? sellersUpdateScore : levUpdateScore,
		shouldContinue: options.useSellers
			? sellersShouldContinue
			: levShouldContinue,
		walkBack: options.useSellers ? walkBack : noopWalkback,
		compareItems: getCompareFunc(options.sortBy),
	}

	// walk the trie, scoring and storing the candidates
	const resultMap = {}
	const results: ScoredItem[] = []

	const rows = initMethod(term.length + 1, trie.depth + 1)
	if (options.threshold <= 0 || term.length === 0) {
		for (const candidate of trie.candidates) {
			addResult(
				results,
				resultMap,
				candidate,
				0,
				{ index: 0, length: 0 },
				term.length,
				scoreMethods.compareItems,
			)
		}
	}

	searchRecurse(trie, term, scoreMethods, rows, results, resultMap, options)

	const sorted = results.sort(scoreMethods.compareItems)

	// if (options.returnMatchData) {
	// 	const denormalize = options.useSellers ? denormalizeMatchPosition : noop
	// 	return sorted.map((candidate) => ({
	// 		item: candidate.item,
	// 		original: candidate.normalized.original,
	// 		key: candidate.normalized.normal.join(""),
	// 		score: candidate.score,
	// 		match: denormalize(candidate.match, candidate.normalized.map),
	// 	}))
	// }

	return sorted.map((candidate) => candidate.item)
}

// wrapper for exporting sellers while allowing options to be passed in
// function fuzzy(term: string, candidate: string, options: Options) {
// 	options = { ...DEFAULT_OPTIONS, ...options }
// 	const initMethod = options.useSellers ? initSellersRows : initLevRows
// 	const scoreMethod = options.useDamerau ? damerauLevenshtein : levenshtein
// 	const getScore = options.useSellers ? getSellersScore : getLevScore
// 	const normalizedTerm = normalize(term, options).normal
// 	const normalized = normalize(candidate, options)

// 	const rows = initMethod(
// 		normalizedTerm.length + 1,
// 		normalized.normal.length + 1,
// 	)
// 	for (let j = 0; j < normalized.normal.length; j++) {
// 		scoreMethod(normalizedTerm, normalized.normal, rows, j)
// 	}

// 	const scoreResult = getScore(rows, normalized.normal.length + 1)

// 	return options.returnMatchData
// 		? {
// 				item: candidate,
// 				original: normalized.original,
// 				key: normalized.normal.join(""),
// 				score: scoreResult.score,
// 				match: options.useSellers
// 					? denormalizeMatchPosition(
// 							walkBack(rows, scoreResult.scoreIndex),
// 							normalized.map,
// 						)
// 					: noop(),
// 			}
// 		: scoreResult.score
// }

// simple one-off search. Useful if you don't expect to use the same candidate list again
function search(
	term: string,
	candidates: string[],
	options?: Partial<Options>,
): string[] {
	const fullOptions = { ...DEFAULT_OPTIONS, ...options }
	const trie: Trie = { children: {}, candidates: [], depth: 0 }
	createSearchTrie(trie, 0, candidates, fullOptions)
	return searchCore(normalize(term, fullOptions).normal, trie, fullOptions)
}

// class that improves performance of searching the same set multiple times
// normalizes the strings and caches the result for future calls
// class Searcher {
// 	options: Options
// 	trie: Trie
// 	count: number

// 	constructor(candidates: string[], options?: Partial<Options>) {
// 		this.options = Object.assign({}, DEFAULT_OPTIONS, options)
// 		this.trie = { children: {}, candidates: [], depth: 0 }
// 		createSearchTrie(this.trie, 0, candidates, this.options)
// 		this.count = candidates.length
// 	}

// 	add(...candidates: string[]) {
// 		createSearchTrie(this.trie, this.count, candidates, this.options)
// 		this.count += candidates.length
// 	}

// 	search(term: string, options?: Options) {
// 		options = Object.assign({}, this.options, options)
// 		return searchCore(normalize(term, this.options).normal, this.trie, options)
// 	}
// }

export { SortKind, search, MatchData, Options }
