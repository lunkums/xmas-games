import * as fuzzy from "./fuzzy"
import * as songs from "./songs"

const SONG_LIST = songs.LIST.map((s) => s.title)

let guessInput = document.getElementById("guess-input")
let goButton = document.getElementById("go-button")
let abortController = new AbortController()

// `t` should fall within (0, 1].
// In practice, the input will be an array index (i) plus 1 divided by the array length
// s.t. the min value is greater than 0 and the max value is 1 (e.g. (i + 1) / N)
// The score will be a whole number.
function getScore(t: number): number {
	if (t <= 0 || t > 1) {
		console.error(
			"Invalid score calculation for ",
			`t = ${t}, defaulting to 100`,
		)
		return 100
	}

	// Magic number ensures only the last 5-6% of the input range returns 0
	const P = 1.42

	return Math.round(100 * (1 - Math.sqrt(t)) ** P)
}

function start() {
	abortController = new AbortController()

	if (
		!(guessInput instanceof HTMLInputElement) ||
		!(goButton instanceof HTMLButtonElement)
	) {
		console.error('"Go" button and "Guess" input weren\'t registered')
		return
	}

	guessInput.addEventListener(
		"input",
		(_) => {
			goButton.disabled = guessInput.value.trim() === ""
		},
		{ signal: abortController.signal },
	)

	guessInput.addEventListener(
		"keydown",
		(ev) => {
			if (ev.key === "Enter") {
				ev.preventDefault()
				goButton.click()
			}
		},
		{ signal: abortController.signal },
	)

	goButton.addEventListener(
		"click",
		() => {
			let result = fuzzy.search(guessInput.value, SONG_LIST, {
				threshold: 0.8,
				useSellers: false,
			})
			console.log(result)
		},
		{ signal: abortController.signal },
	)
}

function pause() {
	abortController.abort()
}

export { start, pause }
