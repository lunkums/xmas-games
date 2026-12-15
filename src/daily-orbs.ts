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

let forms = document.querySelectorAll<HTMLFormElement>(".orbs form")

let totalOrbs = 0

/**
 * Green puzzle
 */

let greenForms = document.querySelectorAll<HTMLFormElement>(".orbs .green form")
let greenHearts = document.querySelectorAll<HTMLElement>(
	".green .heart-icon path",
)
let greenLives = greenHearts.length
let greenOrbs = document.querySelectorAll<HTMLElement>(".green .puzzle-orb")
let greenPoints = 0

/**
 * Blue puzzle
 */

let puzzle3 = document.querySelector<HTMLDivElement>("#puzzle-3")!
let blueTopButtons =
	puzzle3.querySelectorAll<HTMLButtonElement>(".top .match-button")
let blueBottomButtons = puzzle3.querySelectorAll<HTMLButtonElement>(
	".bottom .match-button",
)
let blueLeftSpan = puzzle3.querySelector<HTMLSpanElement>("#puzzle-3-left")!
let blueRightSpan = puzzle3.querySelector<HTMLSpanElement>("#puzzle-3-right")!
let blueHearts = puzzle3.querySelectorAll<HTMLElement>(".heart-icon path")
let blueLives = blueHearts.length
let blueOrbs = puzzle3.querySelectorAll<HTMLElement>(".puzzle-orb")
let bluePoints = 0

/**
 * Purple puzzle
 */

let purpleForm = document.querySelector<HTMLFormElement>(".orbs .purple form")!
let purpleHearts = document.querySelectorAll<HTMLElement>(
	".purple .heart-icon path",
)
let purpleLives = purpleHearts.length
let purpleOrbs = document.querySelectorAll<HTMLElement>(".purple .puzzle-orb")
let purplePoints = 0
let purpleAnswers = document.querySelectorAll<HTMLElement>(".purple .answer")

function start() {
	/**
	 * All puzzles
	 */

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
			"input",
			function (this, ev) {
				let input = ev.target as HTMLInputElement
				let button = this.elements.namedItem("intent") as HTMLButtonElement

				button.disabled = input.value.trim().length < 1
			},
			{ signal: abortController.signal },
		)
	}

	function resolveCategoryColor(category: "green" | "purple"): string {
		return getComputedStyle(document.querySelector(`.${category}`)!)
			.getPropertyValue("--category-color")
			.trim()
	}

	function addScoreOrb(category: "green" | "purple") {
		for (let orb of scoreOrbs) {
			if (orb.classList.contains("filled")) {
				continue
			}

			let categoryColor = resolveCategoryColor(category)

			orb.style.backgroundColor = categoryColor
			orb.style.borderColor = categoryColor
			orb.classList.add("filled")

			++totalOrbs

			if (totalOrbs === 6) {
				let trophy = document.createElement("span")
				trophy.innerText = "🏆"
				trophy.classList.add("orbs", "trophy")

				let scoreOrbs = document.querySelector<HTMLDivElement>("#score-orbs")!
				scoreOrbs.append(trophy)
			}

			break
		}
	}

	function getBackground(color: string, angleDeg: string): string {
		return `conic-gradient(${color} 0deg ${angleDeg}deg, white ${angleDeg}deg)`
	}

	const GREY_FILL_COLOR = "rgb(176, 176, 176)"

	/**
	 * @param preserveFill set to `true` if you want filled hearts to stay filled,
	 * otherwise they will all be set to empty
	 */
	function greyOutHearts(hearts: Iterable<HTMLElement>, preserveFill = false) {
		for (let heart of hearts) {
			if (preserveFill) {
				heart.style.fill =
					heart.style.fill === "none" ? "none" : GREY_FILL_COLOR
			} else {
				heart.style.fill = "none"
			}
			heart.style.stroke = GREY_FILL_COLOR
		}
	}

	/**
	 * Green puzzle
	 */

	for (let form of greenForms) {
		form.addEventListener(
			"submit",
			function (this, ev) {
				ev.preventDefault()

				// Requires that each form has a label and an input child
				let label = this.querySelector("label")!
				let button = this.querySelector("button")!
				let input = this.querySelector("input")!
				let guess = input.value.trim()

				input.value = ""
				button.disabled = true

				let puzzle = key.NAME_GAME[label.textContent.trim()]
				let matches = fuzzy.search(guess, puzzle.acceptedAnswers)

				let chips = this.nextElementSibling!

				function getPointsPerOrb(): number {
					return Math.floor(greenForms.length / 3)
				}

				let chip = document.createElement("span")
				chip.classList.add("chip")
				if (matches.length > 0) {
					chip.classList.add("correct")
					chip.textContent = puzzle.answer

					this.querySelector(".submit-button")!.classList.add("hidden")
					input.hidden = true

					// Can't lose hearts after all questions have been answered
					if (
						document.querySelectorAll(".green input:not([hidden])").length === 0
					) {
						greyOutHearts(greenHearts, true)
					}

					// The player can't win more orbs after losing all lives
					if (greenLives > 0) {
						++greenPoints

						if (greenPoints % getPointsPerOrb() === 0) {
							addScoreOrb("green")
						}

						for (
							let points = greenPoints, i = 0;
							points > 0 && i < 3;
							points -= 3, ++i
						) {
							greenOrbs[i].style.background = getBackground(
								resolveCategoryColor("green"),
								String(360 * Math.min(points / 3, 1)),
							)
						}
					}
				} else {
					chip.classList.add("incorrect")
					chip.textContent = guess

					// The player can't lose all lives after collection all orbs
					if (greenPoints < getPointsPerOrb() * 3) {
						greenLives = Math.max(0, greenLives - 1)
					}

					// still kickin'!
					if (greenLives > 0 && greenPoints < getPointsPerOrb() * 3) {
						greenHearts[greenLives].style.fill = "none"
					}
					// game over
					else if (greenLives < 1) {
						greyOutHearts(greenHearts)

						let points = greenPoints
						for (let orb of greenOrbs) {
							if (points < getPointsPerOrb()) {
								// hack to get the degrees
								let angle = orb.style.background
									.split(" ")
									.slice(-1)[0]
									.split("deg")[0]
								orb.style.background = getBackground(GREY_FILL_COLOR, angle)
								orb.style.borderColor = GREY_FILL_COLOR
							}
							points -= 3
						}
					}
				}

				chips.prepend(chip)
			},
			{ signal: abortController.signal },
		)
	}

	/**
	 * Blue puzzle
	 */

	blueLeftSpan.addEventListener(
		"click",
		function (this) {
			this.textContent = "Character"

			for (let button of blueTopButtons) {
				button.hidden = false
			}
		},
		{ signal: abortController.signal },
	)

	for (let button of blueTopButtons) {
		button.addEventListener(
			"click",
			function (this) {
				for (let button of blueTopButtons) {
					button.hidden = false
				}

				blueLeftSpan.replaceChildren(this.cloneNode(true))
				this.hidden = true
			},
			{ signal: abortController.signal },
		)
	}

	blueRightSpan.addEventListener(
		"click",
		function (this) {
			this.textContent = "Episode"

			for (let button of blueBottomButtons) {
				button.hidden = false
			}
		},
		{ signal: abortController.signal },
	)

	for (let button of blueBottomButtons) {
		button.addEventListener(
			"click",
			function (this) {
				for (let button of blueBottomButtons) {
					button.hidden = false
				}

				blueRightSpan.replaceChildren(this.cloneNode(true))
				this.hidden = true
			},
			{ signal: abortController.signal },
		)
	}

	/**
	 * Purple puzzle
	 */

	purpleForm.addEventListener(
		"submit",
		function (this, ev) {
			ev.preventDefault()

			// Requires that each form has a label and an input child
			//let label = this.querySelector("label")!
			let button = this.querySelector("button")!
			let input = this.querySelector("input")!
			let guess = input.value.trim()

			input.value = ""
			button.disabled = true

			let matches = fuzzy.search(guess, Object.keys(key.COUNTRY_MAP))

			let chips = this.nextElementSibling!

			function getPointsPerOrb(): number {
				return Math.floor(purpleAnswers.length / 3)
			}

			let chip = document.createElement("span")
			chip.classList.add("chip")

			let match = matches.at(0)
			// A defined match means the guess is a valid country
			if (match) {
				let idx = key.COUNTRY_MAP[match]
				let country = key.COUNTRIES[idx]

				let displayText = `${country.emoji} ${country.name}`

				for (let child of chips.children) {
					if (child.textContent.startsWith(displayText)) {
						// Ignore repeat guesses
						return
					}
				}

				chip.textContent = displayText + ` (${country.coverage}% red)`

				// If it's in the top 10, it's a winning answer
				if (idx < 10) {
					chip.textContent += " ✓"
					chip.classList.add("correct")

					let answerLine = purpleAnswers[idx]

					answerLine.classList.remove("underlined")
					answerLine.textContent = country.name

					let unansweredLines = document.querySelectorAll(
						".purple .answer.underlined",
					)

					// All questions answered correctly
					if (unansweredLines.length === 0) {
						input.hidden = true
						this.querySelector(".submit-button")!.classList.add("hidden")
						greyOutHearts(purpleHearts, true)
					}

					input.placeholder = `${unansweredLines.length} countries remaining...`

					// The player can't win more orbs after losing all lives
					// Also, check if the answer has already been guessed
					if (purpleLives > 0) {
						++purplePoints

						if (purplePoints % getPointsPerOrb() === 0) {
							addScoreOrb("purple")
						}

						for (
							let points = purplePoints, i = 0;
							points > 0 && i < 3;
							points -= 3, ++i
						) {
							purpleOrbs[i].style.background = getBackground(
								resolveCategoryColor("purple"),
								String(360 * Math.min(points / 3, 1)),
							)
						}
					}
				}
				// If it's in the top 20, it's a neutral answer
				else if (country.coverage > 66) {
					// noop
					chip.textContent += " ~"
				}
				// Otherwise it's a losing answer
				else {
					chip.textContent += " 𐄂"
					chip.classList.add("incorrect")
				}
			}
			// An undefined match means the guess isn't a valid country
			else {
				for (let child of chips.children) {
					if (child.textContent.toLowerCase().endsWith(guess.toLowerCase())) {
						// Ignore repeat guesses
						return
					}
				}

				chip.classList.add("incorrect")
				chip.textContent = `${guess} 𐄂`
			}

			if (chip.classList.contains("incorrect")) {
				// The player can't lose all lives after collection all orbs
				if (purplePoints < getPointsPerOrb() * 3) {
					purpleLives = Math.max(0, purpleLives - 1)
				}

				// still kickin'!
				if (purpleLives > 0 && purplePoints < getPointsPerOrb() * 3) {
					purpleHearts[purpleLives].style.fill = "none"
				}
				// game over
				else if (purpleLives < 1) {
					greyOutHearts(purpleHearts)

					let points = purplePoints
					for (let orb of purpleOrbs) {
						if (points < getPointsPerOrb()) {
							// hack to get the degrees
							let angle = orb.style.background
								.split(" ")
								.slice(-1)[0]
								.split("deg")[0]
							orb.style.background = getBackground(GREY_FILL_COLOR, angle)
							orb.style.borderColor = GREY_FILL_COLOR
						}
						points -= 3
					}
				}
			}

			chips.prepend(chip)
		},
		{ signal: abortController.signal },
	)

	// For testing, automatically toggles a specific puzzle
	document.querySelector<HTMLElement>("#TESTING")!.click()
}

function pause() {
	abortController.abort()
}

export { pause, start }
