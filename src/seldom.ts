import * as fuzzy from "./fuzzy"
import * as key from "./key"

let sortedSongs = key.SONGS.toSorted((a, b) => b.plays - a.plays)

let songTitles = sortedSongs.flatMap((song) => [
	song.title,
	...(song.alias ?? []),
])

let songIndexes: Record<string, number> = Object.fromEntries(
	sortedSongs.flatMap((song, index) => [
		[song.title, index],
		...(song.alias ?? []).map((title) => [title, index]),
	]),
)

let guessInput = document.querySelector<HTMLInputElement>("#guess-input")!
let goButton = document.querySelector<HTMLButtonElement>("#go-button")!
let abortController = new AbortController()
let guessRows = document.getElementsByClassName("seldom-guess")
let errorText = document.getElementById("error-text")
let indicators = document.getElementsByClassName("indicator")

let scorePopup = document.querySelector(
	"#seldom dialog",
)! as HTMLDialogElement & {
	startTime: number
	score: number
	targetSpan: HTMLSpanElement
	guessIdx: number
}

let errorTextTimeout = 0
let gameOverTimeout = 0

let guessesMade = 0
let totalScore = 0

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
		!(goButton instanceof HTMLButtonElement) ||
		!(errorText instanceof HTMLParagraphElement)
	) {
		console.error(
			"Event listeners couldn't be registered due to missing HTML elements",
		)
		return
	}

	function clearErrorText() {
		if (!(errorText instanceof HTMLParagraphElement)) {
			console.warn("Error text isn't an HTML element of the expected type")
			return
		}

		// A blank error text uses nbsp to preserve height
		errorText.textContent = "\xa0"
	}

	function setTimedErrorText(error: string) {
		if (!(errorText instanceof HTMLParagraphElement)) {
			console.warn("Error text isn't an HTML element of the expected type")
			return
		}

		window.clearTimeout(errorTextTimeout)

		errorText.textContent = error

		errorTextTimeout = window.setTimeout(() => {
			clearErrorText()
		}, 5000)
	}

	function isGameOver(): boolean {
		return guessesMade >= guessRows.length
	}

	clearErrorText()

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

	guessInput.addEventListener(
		"submit",
		(ev) => {
			ev.preventDefault()
			goButton.click()
		},
		{ signal: abortController.signal },
	)

	goButton.addEventListener(
		"click",
		() => {
			if (isGameOver()) {
				console.warn("Can't make any more guesses")
				return
			}

			let searchResults = fuzzy.search(guessInput.value, songTitles)

			guessInput.value = ""
			goButton.disabled = true
			clearErrorText()

			if (searchResults.length === 0) {
				setTimedErrorText("Not on the board - try another")
				return
			}

			if (searchResults.length !== 1) {
				setTimedErrorText(
					"Close, but not close enough - try being more specific",
				)
				return
			}

			let searchResult = searchResults[0]

			if (!(searchResult in songIndexes)) {
				console.error("Search result doesn't have a matching song")
				setTimedErrorText("Not on the board - try another")
				return
			}

			let matchingSongIdx = songIndexes[searchResult]
			let fullSongTitle = sortedSongs[matchingSongIdx].title

			let leftSpans = document.querySelectorAll(".seldom .left")

			for (let leftSpan of leftSpans) {
				if (
					fullSongTitle ===
					leftSpan.textContent.slice(leftSpan.textContent.indexOf(" ") + 1)
				) {
					setTimedErrorText(`Already guessed "${fullSongTitle}"`)
					return
				}
			}

			// The player made a correct guess

			guessInput.blur()

			let guessRow = guessRows[guessesMade]
			guessRow.classList.remove("inactive-guess")
			guessRow.classList.add("active-guess")

			let t = (matchingSongIdx + 1) / sortedSongs.length
			let score = getScore(t)

			function lerpColor(t: number, a: [number, number, number]) {
				// from https://en.wikipedia.org/wiki/Linear_interpolation
				function lerp(a: number, b: number, t: number) {
					return a * (1 - t) + b * t
				}

				//color: rgb(212, 204, 192)
				//color: rgb(232, 169, 18)
				return (
					"#" +
					Math.round(lerp(a[0], 232, t)).toString(16) +
					Math.round(lerp(a[1], 169, t)).toString(16) +
					Math.round(lerp(a[2], 18, t)).toString(16)
				)
			}

			function getDescriptorFromScore(score: number) {
				if (score < 1) {
					return "SELDOM!"
				}
				if (score <= 5) {
					return "Ultra rare"
				}
				if (score <= 15) {
					return "Very rare"
				}
				if (score <= 30) {
					return "Rare"
				}
				if (score <= 50) {
					return "Uncommon"
				}
				if (score <= 75) {
					return "Common"
				}
				return "Obvious"
			}

			let scoreDescriptor = getDescriptorFromScore(score)

			scorePopup.textContent = "100"
			scorePopup.startTime = performance.now()
			scorePopup.score = score
			scorePopup.targetSpan = guessRow.querySelector<HTMLSpanElement>(".right")!
			scorePopup.guessIdx = guessesMade

			scorePopup.showModal()

			function animateFrame(now: number) {
				const ANIM_DURATION_SEC = 5

				let tMilsec = now - scorePopup.startTime
				let tSec = tMilsec / 1000
				let t = Math.min(1, tSec / ANIM_DURATION_SEC)
				let score = scorePopup.score
				let displayedScore =
					100 + (score - 100) * (10 * t ** 3 - 15 * t ** 4 + 6 * t ** 5)
				const P = 2
				const Q = 3
				displayedScore = Math.round(
					100 + (score - 100) * (t ** P / (t ** P + (1 - t) ** Q)),
				)

				let lerpT = 1 - displayedScore / 100

				if (displayedScore === 0) {
					scorePopup.textContent = "SELDOM!"
				} else {
					scorePopup.textContent = displayedScore.toString()
				}
				scorePopup.style.color = lerpColor(lerpT, [44, 40, 37])

				let indicator = indicators[scorePopup.guessIdx] as HTMLElement
				indicator.style.bottom = `${Math.min(99, displayedScore)}%`
				indicator.style.backgroundColor = lerpColor(lerpT, [161, 161, 161])
				indicator.hidden = false

				if (tMilsec > (ANIM_DURATION_SEC + 0.5) * 1000) {
					scorePopup.targetSpan.style.color = lerpColor(lerpT, [212, 204, 192])
					scorePopup.targetSpan.textContent = score.toString()

					scorePopup.classList.remove("pulse")
					scorePopup.close()
					return
				}

				if (tMilsec > (ANIM_DURATION_SEC - 0.5) * 1000) {
					if (!scorePopup.classList.contains("pulse")) {
						scorePopup.classList.add("pulse")
					}
				}

				requestAnimationFrame(animateFrame)
			}
			requestAnimationFrame(animateFrame)

			if (score < 1) {
				//window.alert("SELDOM!")
			}

			let leftSpan = guessRow.querySelector(".left")
			if (leftSpan) {
				leftSpan.textContent = `${guessesMade + 1}. ${fullSongTitle}`
			}
			guessRow.querySelector<HTMLSpanElement>(".right")!.textContent = "?"

			++guessesMade
			totalScore += score

			if (isGameOver()) {
				guessInput.placeholder = "Game over..."
				guessInput.disabled = true
				goButton.disabled = true

				gameOverTimeout = window.setTimeout(() => {
					window.alert(
						"Name a song that has appeared on a mixtape from " +
							"Oli or Luke (excluding songs they've " +
							"personally written or covered)\n\n" +
							totalScore,
					)
				}, 100)
			} else {
				guessInput.placeholder = `Guess ${guessesMade + 1} of ${guessRows.length}`
			}
		},
		{ signal: abortController.signal },
	)
}

function pause() {
	abortController.abort()
	window.clearTimeout(errorTextTimeout)
	window.clearTimeout(gameOverTimeout)
}

export { pause, start }
