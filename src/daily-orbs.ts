import * as fuzzy from "./fuzzy"
import * as key from "./key"

let abortController = new AbortController()

let puzzleHeaders = document.querySelectorAll<HTMLButtonElement>(
	".orbs.puzzle-header",
)
let puzzles = document.querySelectorAll<HTMLDivElement>(".orbs.puzzle")
let homeButtons = document.querySelectorAll<HTMLElement>(".home-button")
let bottomHomeButton =
	document.querySelector<HTMLButtonElement>("button.home-button")!

let scoreOrbs = document.querySelectorAll<HTMLSpanElement>(".score-orb")

let forms = document.querySelectorAll<HTMLFormElement>("form.orbs")

let greenHearts = document.querySelectorAll<HTMLElement>(
	".green .heart-icon path",
)
let greenLives = greenHearts.length
let greenOrbs = document.querySelectorAll<HTMLElement>(".green .puzzle-orb")
let greenPoints = 0
let maxGreenPoints = forms.length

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

				input.value = ""

				let match = fuzzy.search(guess, key.NAME_GAME[label.textContent.trim()])

				let chips = this.nextElementSibling!

				const GREEN_FILL_COLOR = "#4caf50"
				const GREY_FILL_COLOR = "rgb(176, 176, 176)"

				function getPointsPerOrb(): number {
					return Math.floor(maxGreenPoints / 3)
				}

				function getBackground(color: string, angleDeg: string): string {
					return `conic-gradient(${color} 0deg ${angleDeg}deg, white ${angleDeg}deg)`
				}

				let chip = document.createElement("span")
				chip.classList.add("chip")
				if (match.length > 0) {
					chip.classList.add("correct")
					chip.textContent = match[0]

					this.querySelector(".submit-button")!.classList.add("hidden")
					input.hidden = true

					// The player can't win more orbs after losing all lives
					if (greenLives > 0) {
						++greenPoints

						if (greenPoints % getPointsPerOrb() === 0) {
							for (let orb of scoreOrbs) {
								if (orb.classList.contains("filled")) {
									continue
								}

								orb.classList.add("filled")
								orb.style.backgroundColor = GREEN_FILL_COLOR
								orb.style.borderColor = GREEN_FILL_COLOR

								break
							}
						}

						for (
							let points = greenPoints, i = 0;
							points > 0 && i < 3;
							points -= 3, ++i
						) {
							greenOrbs[i].style.background = getBackground(
								GREEN_FILL_COLOR,
								String(360 * Math.min(points / 3, 1)),
							)
						}
					}
				} else {
					chip.classList.add("incorrect")
					chip.textContent = guess

					// The player can't lose all lives after collection all orbs
					if (greenPoints < getPointsPerOrb() * 3) {
						--greenLives
					}

					// still kickin'!
					if (greenLives > 0 && greenPoints < getPointsPerOrb() * 3) {
						greenHearts[greenLives].style.fill = "none"
					}
					// game over
					else if (greenLives < 1) {
						for (let heart of greenHearts) {
							heart.style.fill = "none"
							heart.style.stroke = GREY_FILL_COLOR
						}

						let points = greenPoints
						for (let greenOrb of greenOrbs) {
							if (points < getPointsPerOrb()) {
								// hack to get the degrees
								let angle = greenOrb.style.background
									.split(" ")
									.slice(-1)[0]
									.split("deg")[0]
								greenOrb.style.background = getBackground(
									GREY_FILL_COLOR,
									angle,
								)
								greenOrb.style.borderColor = GREY_FILL_COLOR
							}
							points -= 3
						}
					}
				}

				chips.prepend(chip)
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
	document.querySelector<HTMLElement>("#TESTING")!.click()
}

function pause() {
	abortController.abort()
}

export { pause, start }
