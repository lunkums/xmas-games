import * as fuzzy from "./fuzzy"
import * as songs from "./songs"

const SONG_LIST = songs.LIST.map((s) => s.title)

let guessInput = document.getElementById("guess-input")
let goButton = document.getElementById("go-button")
let abortController = new AbortController()
let guessRows = document.getElementsByClassName("seldom-guess")
let errorText = document.getElementById("error-text")

let errorTextTimeout: NodeJS.Timeout | undefined = undefined

let guessesMade = 0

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

		clearTimeout(errorTextTimeout)

		errorText.textContent = error

		errorTextTimeout = setTimeout(() => {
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

			guessRows[guessesMade].textContent = `${guessesMade + 1}. ${match}`
			++guessesMade

			if (isGameOver()) {
				guessInput.placeholder = "Game over..."
				guessInput.disabled = true
				goButton.disabled = true
			} else {
				guessInput.placeholder = `Guess ${guessesMade + 1} of ${guessRows.length}`
			}
		},
		{ signal: abortController.signal },
	)
}

function pause() {
	abortController.abort()
	clearTimeout(errorTextTimeout)
}

export { start, pause }
