import * as fuzzy from "./fuzzy"
import * as key from "./key"

// Example puzzle where you match two pictures:
// https://dailyorbs.com/climate-twins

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
 * Orange puzzle
 */

let orangeHearts = document.querySelectorAll<HTMLElement>(
	".orange .heart-icon path",
)
let orangeLives = orangeHearts.length
let orangeOrbs = document.querySelectorAll<HTMLElement>(".orange .puzzle-orb")
let orangePoints = 0

let puzzle1 = document.querySelector<HTMLDivElement>("#puzzle-1")!
let orangeTopButtons =
	puzzle1.querySelectorAll<HTMLButtonElement>(".top .match-button")
let orangeBottomButtons = puzzle1.querySelectorAll<HTMLButtonElement>(
	".bottom .match-button",
)
let orangeMiddle = puzzle1.querySelector<HTMLDivElement>(".middle")!
let orangeLeftSpan = puzzle1.querySelector<HTMLSpanElement>("#puzzle-1-left")!
let orangeRightSpan = puzzle1.querySelector<HTMLSpanElement>("#puzzle-1-right")!
let orangeChipTemplate = puzzle1.querySelector<HTMLTemplateElement>("template")!
let orangeChips = puzzle1.querySelector<HTMLDivElement>(".chips")!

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

let blueHearts = document.querySelectorAll<HTMLElement>(
	".blue .heart-icon path",
)
let blueLives = blueHearts.length
let blueOrbs = document.querySelectorAll<HTMLElement>(".blue .puzzle-orb")
let bluePoints = 0

let puzzle3 = document.querySelector<HTMLDivElement>("#puzzle-3")!
let blueTopButtons =
	puzzle3.querySelectorAll<HTMLButtonElement>(".top .match-button")
let blueBottomButtons = puzzle3.querySelectorAll<HTMLButtonElement>(
	".bottom .match-button",
)
let blueMiddle = puzzle3.querySelector<HTMLDivElement>(".middle")!
let blueLeftSpan = puzzle3.querySelector<HTMLSpanElement>("#puzzle-3-left")!
let blueRightSpan = puzzle3.querySelector<HTMLSpanElement>("#puzzle-3-right")!
let blueChipTemplate = puzzle3.querySelector<HTMLTemplateElement>("template")!
let blueChips = puzzle3.querySelector<HTMLDivElement>(".chips")!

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

	type Category = "orange" | "green" | "blue" | "purple"

	function resolveCategoryColor(category: Category): string {
		return getComputedStyle(document.querySelector(`.${category}`)!)
			.getPropertyValue("--category-color")
			.trim()
	}

	function addScoreOrb(category: Category) {
		++totalOrbs

		let categoryColor = resolveCategoryColor(category)

		// All placeholder orbs are filled, add an extra one
		if (totalOrbs > 6) {
			let scoreOrb = scoreOrbs[0]
			let orb = scoreOrb.cloneNode(true) as HTMLElement
			orb.style.backgroundColor = categoryColor
			orb.style.borderColor = categoryColor

			scoreOrb.parentElement!.append(orb)

			return
		}

		// Fill the next empty placeholder orb
		for (let orb of scoreOrbs) {
			if (orb.classList.contains("filled")) {
				continue
			}

			orb.style.backgroundColor = categoryColor
			orb.style.borderColor = categoryColor
			orb.classList.add("filled")

			break
		}

		// 6 points to win!
		if (totalOrbs === 6) {
			let trophy = document.createElement("span")
			trophy.innerText = "🏆"
			trophy.classList.add("orbs", "trophy")

			let scoreOrbs = document.querySelector<HTMLDivElement>("#score-orbs")!
			scoreOrbs.append(trophy)
		}
	}

	function greyOutPartialOrbs(
		points: number,
		pointsPerOrb: number,
		orbs: NodeListOf<HTMLElement>,
	) {
		let remainingPoints = points
		for (let orb of orbs) {
			if (remainingPoints < pointsPerOrb) {
				// hack to get the degrees
				let angle = orb.style.background.split(" ").slice(-1)[0].split("deg")[0]
				orb.style.background = getBackground(GREY_FILL_COLOR, angle)
				orb.style.borderColor = GREY_FILL_COLOR
			}
			remainingPoints -= 3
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

	function onPointWon(
		numPoints: number,
		pointsPerOrb: number,
		orbs: NodeListOf<HTMLElement>,
		cat: Category,
	) {
		if (numPoints % pointsPerOrb === 0) {
			addScoreOrb(cat)
		}

		for (let points = numPoints, i = 0; points > 0 && i < 3; points -= 3, ++i) {
			orbs[i].style.background = getBackground(
				resolveCategoryColor(cat),
				String(360 * Math.min(points / 3, 1)),
			)
		}
	}

	function onLifeLost(
		lives: number,
		points: number,
		pointsPerOrb: number,
		hearts: NodeListOf<HTMLElement>,
		orbs: NodeListOf<HTMLElement>,
	) {
		// still kickin'!
		if (lives > 0 && points < pointsPerOrb * 3) {
			hearts[lives].style.fill = "none"
		}
		// game over
		else if (lives < 1) {
			greyOutHearts(hearts)
			greyOutPartialOrbs(points, pointsPerOrb, orbs)
		}
	}

	const CHECK_MARK = "✓"
	const CROSS_MARK = "✗"
	const NEUTR_MARK = "○"

	/**
	 * Orange puzzle
	 */

	function checkOrangeWin() {
		let nameButton = orangeLeftSpan.querySelector("button")
		let pictureSpan = orangeRightSpan.querySelector("img")

		// Requires a selected character and episode
		if (nameButton === null || pictureSpan === null) {
			return
		}

		// These images should have the right attributes
		let name = nameButton.textContent.trim()
		let picture = pictureSpan.getAttribute("data-value")!

		function getPointsPerOrb(): number {
			return Math.floor(orangeTopButtons.length / 3)
		}

		let chip = orangeChipTemplate.content.cloneNode(true) as HTMLDivElement
		let pictureSelect = chip.querySelector(".picture-select")! as HTMLElement
		let result = chip.querySelector(".result")! as HTMLSpanElement
		let leftPara = chip.querySelector(".left p")! as HTMLParagraphElement
		let rightImg = chip.querySelector(".right img")! as HTMLImageElement
		let subText = chip.querySelector(".sub-text")! as HTMLParagraphElement

		leftPara.textContent = name
		rightImg.src = pictureSpan.src

		let answer = name
		let guess = picture

		// TODO: Add subtext for correct answers
		subText.textContent = ""
		subText.classList = ""

		if (guess == answer) {
			result.textContent = CHECK_MARK
			pictureSelect.classList.add("color-green")

			let selectedTopButton = puzzle1.querySelector<HTMLButtonElement>(
				".top .match-button[hidden]",
			)!
			selectedTopButton.disabled = true
			let selectedBottomButton = puzzle1.querySelector<HTMLButtonElement>(
				".bottom .match-button[hidden]",
			)!
			selectedBottomButton.disabled = true

			// Can't lose hearts after all questions have been answered
			if (
				puzzle1.querySelectorAll(".top .match-button:not([disabled])")
					.length === 0
			) {
				orangeMiddle.hidden = true
				greyOutHearts(orangeHearts, true)
			}

			// The player can't win more orbs after losing all lives
			if (orangeLives > 0) {
				++orangePoints

				onPointWon(orangePoints, getPointsPerOrb(), orangeOrbs, "orange")
			}
		} else {
			result.textContent = CROSS_MARK
			pictureSelect.classList.add("color-red")

			// The player can't lose all lives after collection all orbs
			if (orangePoints < getPointsPerOrb() * 3) {
				orangeLives = Math.max(0, orangeLives - 1)
			}

			onLifeLost(
				orangeLives,
				orangePoints,
				getPointsPerOrb(),
				orangeHearts,
				orangeOrbs,
			)
		}

		showAll(orangeTopButtons)
		showAll(orangeBottomButtons)

		orangeLeftSpan.textContent = "Name"
		orangeRightSpan.textContent = "Picture"

		orangeChips.prepend(chip)
	}

	orangeLeftSpan.addEventListener(
		"click",
		function (this) {
			this.textContent = "Name"
			showAll(orangeTopButtons)
		},
		{ signal: abortController.signal },
	)

	for (let button of orangeTopButtons) {
		button.addEventListener(
			"click",
			function (this) {
				showAll(orangeTopButtons)

				orangeLeftSpan.replaceChildren(this.cloneNode(true))
				this.hidden = true

				checkOrangeWin()
			},
			{ signal: abortController.signal },
		)
	}

	orangeRightSpan.addEventListener(
		"click",
		function (this) {
			this.textContent = "Picture"

			showAll(orangeBottomButtons)
		},
		{ signal: abortController.signal },
	)

	for (let button of orangeBottomButtons) {
		button.addEventListener(
			"click",
			function (this) {
				showAll(orangeBottomButtons)

				orangeRightSpan.replaceChildren(this.cloneNode(true))
				this.hidden = true

				checkOrangeWin()
			},
			{ signal: abortController.signal },
		)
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
					chip.textContent = puzzle.answer + " " + CHECK_MARK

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

						onPointWon(greenPoints, getPointsPerOrb(), greenOrbs, "green")
					}
				} else {
					chip.classList.add("incorrect")
					chip.textContent = guess + " " + CROSS_MARK

					// The player can't lose all lives after collection all orbs
					if (greenPoints < getPointsPerOrb() * 3) {
						greenLives = Math.max(0, greenLives - 1)
					}

					onLifeLost(
						greenLives,
						greenPoints,
						getPointsPerOrb(),
						greenHearts,
						greenOrbs,
					)
				}

				chips.prepend(chip)
			},
			{ signal: abortController.signal },
		)
	}

	/**
	 * Blue puzzle
	 */

	function showAll(parent: NodeListOf<HTMLElement>) {
		for (let child of parent) {
			child.hidden = false
		}
	}

	function checkWin() {
		let characterImg = blueLeftSpan.querySelector("img")
		let episodeImg = blueRightSpan.querySelector("img")

		// Requires a selected character and episode
		if (characterImg === null || episodeImg === null) {
			return
		}

		// These images should have the right attributes
		let character = characterImg.getAttribute("data-key")!
		let episode = episodeImg.getAttribute("data-value")!

		function getPointsPerOrb(): number {
			return Math.floor(blueTopButtons.length / 3)
		}

		let chip = blueChipTemplate.content.cloneNode(true) as HTMLDivElement
		let pictureSelect = chip.querySelector(".picture-select")! as HTMLElement
		let result = chip.querySelector(".result")! as HTMLSpanElement
		let leftImg = chip.querySelector(".left img")! as HTMLImageElement
		let rightImg = chip.querySelector(".right img")! as HTMLImageElement
		let subText = chip.querySelector(".sub-text")! as HTMLParagraphElement

		leftImg.src = characterImg.src
		rightImg.src = episodeImg.src

		let answer = key.FIRST_IMPRESSIONS[character]
		let guess = episode

		// TODO: Add subtext for correct answers
		subText.textContent = ""
		subText.classList = ""

		if (guess == answer) {
			result.textContent = CHECK_MARK
			pictureSelect.classList.add("color-green")

			let selectedTopButton = puzzle3.querySelector<HTMLButtonElement>(
				".top .match-button[hidden]",
			)!
			selectedTopButton.disabled = true
			let selectedBottomButton = puzzle3.querySelector<HTMLButtonElement>(
				".bottom .match-button[hidden]",
			)!
			selectedBottomButton.disabled = true

			// Can't lose hearts after all questions have been answered
			if (
				puzzle3.querySelectorAll(".top .match-button:not([disabled])")
					.length === 0
			) {
				blueMiddle.hidden = true
				greyOutHearts(blueHearts, true)
			}

			// The player can't win more orbs after losing all lives
			if (blueLives > 0) {
				++bluePoints

				onPointWon(bluePoints, getPointsPerOrb(), blueOrbs, "blue")
			}
		} else {
			result.textContent = CROSS_MARK
			pictureSelect.classList.add("color-red")

			// The player can't lose all lives after collection all orbs
			if (bluePoints < getPointsPerOrb() * 3) {
				blueLives = Math.max(0, blueLives - 1)
			}

			onLifeLost(blueLives, bluePoints, getPointsPerOrb(), blueHearts, blueOrbs)
		}

		showAll(blueTopButtons)
		showAll(blueBottomButtons)

		blueLeftSpan.textContent = "Character"
		blueRightSpan.textContent = "Episode"

		blueChips.prepend(chip)
	}

	blueLeftSpan.addEventListener(
		"click",
		function (this) {
			this.textContent = "Character"
			showAll(blueTopButtons)
		},
		{ signal: abortController.signal },
	)

	for (let button of blueTopButtons) {
		button.addEventListener(
			"click",
			function (this) {
				showAll(blueTopButtons)

				blueLeftSpan.replaceChildren(this.cloneNode(true))
				this.hidden = true

				checkWin()
			},
			{ signal: abortController.signal },
		)
	}

	blueRightSpan.addEventListener(
		"click",
		function (this) {
			this.textContent = "Episode"

			showAll(blueBottomButtons)
		},
		{ signal: abortController.signal },
	)

	for (let button of blueBottomButtons) {
		button.addEventListener(
			"click",
			function (this) {
				showAll(blueBottomButtons)

				blueRightSpan.replaceChildren(this.cloneNode(true))
				this.hidden = true

				checkWin()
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
					chip.textContent += " " + CHECK_MARK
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

						onPointWon(purplePoints, getPointsPerOrb(), purpleOrbs, "purple")
					}
				}
				// If it's in the top 20, it's a neutral answer
				else if (country.coverage > 66) {
					// noop
					chip.textContent += " " + NEUTR_MARK
				}
				// Otherwise it's a losing answer
				else {
					chip.textContent += " " + CROSS_MARK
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

				onLifeLost(
					purpleLives,
					purplePoints,
					getPointsPerOrb(),
					purpleHearts,
					purpleOrbs,
				)
			}

			chips.prepend(chip)
		},
		{ signal: abortController.signal },
	)

	// For testing, automatically toggles a specific puzzle
	//document.querySelector<HTMLElement>("#TESTING")!.click()
}

function pause() {
	abortController.abort()
}

export { pause, start }
