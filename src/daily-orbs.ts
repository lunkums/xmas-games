import * as fuzzy from "./fuzzy"
import * as key from "./key"

// For testing: https://dailyorbs.com/2026-10-28

let abortController = new AbortController()

let puzzleHeaders = document.querySelectorAll<HTMLButtonElement>(
	".orbs.puzzle-header",
)
let puzzles = document.querySelectorAll<HTMLDivElement>(".orbs.puzzle")
let homeButtons = document.querySelectorAll<HTMLElement>(".home-button")
let bottomHomeButton =
	document.querySelector<HTMLButtonElement>("button.home-button")!

let forms: NodeListOf<HTMLFormElement> = document.querySelectorAll("form.orbs")

function start() {
	abortController = new AbortController()

	for (let puzzleHeader of puzzleHeaders) {
		puzzleHeader.addEventListener(
			"click",
			function (this, _) {
				for (let header of puzzleHeaders) {
					header.classList.add("disabled")
				}

				for (let puzzle of puzzles) {
					puzzle.classList.add("disabled")
				}

				this.classList.remove("disabled")

				for (let e of this.ariaControlsElements ?? []) {
					e.classList.remove("disabled")
				}

				bottomHomeButton.disabled = false
				bottomHomeButton.hidden = false
			},
			{ signal: abortController.signal },
		)
	}

	for (let homeButton of homeButtons) {
		homeButton.addEventListener(
			"click",
			function (this, _) {
				for (let header of puzzleHeaders) {
					header.classList.remove("disabled")
				}

				for (let puzzle of puzzles) {
					puzzle.classList.add("disabled")
				}

				bottomHomeButton.disabled = true
				bottomHomeButton.hidden = true
			},
			{ signal: abortController.signal },
		)
	}

	for (let form of forms) {
		form.addEventListener(
			"submit",
			function (this, ev) {
				ev.preventDefault()

				// Requires that each form has a label and an input child
				let label = this.querySelector("label")!
				let input = this.querySelector("input")!
				let guess = input.value.trim()

				let match = fuzzy.search(guess, key.NAME_GAME[label.textContent.trim()])

				if (match.length > 0) {
					window.alert("Correct!")
				} else {
					window.alert("Incorrect!")
				}
			},
			{ signal: abortController.signal },
		)

		form.addEventListener(
			"input",
			function (this, ev) {
				let input = ev.target as HTMLInputElement
				let button = this.elements.namedItem("intent") as HTMLButtonElement

				button.disabled = input.value.trim().length < 1
			},
			{ signal: abortController.signal },
		)
	}

	// For testing, automatically toggles a specific puzzle
	//;(document.querySelector("#TESTING") as HTMLElement).click()
}

function pause() {
	abortController.abort()
}

export { pause, start }
