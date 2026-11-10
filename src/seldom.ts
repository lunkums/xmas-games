import * as fuzzy from "./fuzzy"
import * as songs from "./songs"

const SONG_LIST: string[] = songs.LIST.toSorted((a, b) => {
	return b.plays - a.plays
}).map((s) => s.title)

let guessInput = document.getElementById("guess-input")
let goButton = document.getElementById("go-button")
let abortController = new AbortController()
let guessRows = document.getElementsByClassName("seldom-guess")
let errorText = document.getElementById("error-text")
let indicators = document.getElementsByClassName("indicator")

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

		errorText.textContent = ""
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

	goButton.addEventListener(
		"click",
		() => {
			if (isGameOver()) {
				console.warn("Can't make any more guesses")
				return
			}

			let results = fuzzy.search(guessInput.value, SONG_LIST)

			guessInput.value = ""
			clearErrorText()

			if (results.length === 0) {
				setTimedErrorText("Not on the board - try another")
				return
			}

			if (results.length !== 1) {
				console.warn("A guess must have exactly one matching result")
				return
			}

			let match = results[0]

			for (let guessRow of guessRows) {
				if (
					match ===
					guessRow.textContent.slice(guessRow.textContent.indexOf(" ") + 1)
				) {
					setTimedErrorText(`Already guessed "${match}"`)
					return
				}
			}

			let guessRow = guessRows[guessesMade]
			guessRow.classList.remove("inactive-guess")
			guessRow.classList.add("active-guess")

			let idx = SONG_LIST.indexOf(match)
			let score = idx >= 0 ? getScore((idx + 1) / SONG_LIST.length) : 100

			if (guessesMade < indicators.length) {
				let indicator = indicators[guessesMade] as HTMLElement
				indicator.style.bottom = `${Math.min(99, score)}%`
				indicator.hidden = false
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

			if (score < 1) {
				window.alert("SELDOM!")
			}

			let leftSpan = guessRow.querySelector(".left")
			if (leftSpan) {
				leftSpan.textContent = `${guessesMade + 1}. ${match}`
			}
			let rightSpan = guessRow.querySelector(".right")
			if (rightSpan) {
				rightSpan.textContent = `${score} ${scoreDescriptor}`
			}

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

export { start, pause }
