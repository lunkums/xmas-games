const CATEGORIES = [
	{
		class: "yellow",
		title: "OLI'S FRAGRANT INTERESTS",
		items: ["INCENSE", "LAVENDER", "LUSH", "TEA"],
	},
	{
		class: "green",
		title: "STOPS BETWEEN CBUS AND CHICAGO",
		items: ["BUC-EE'S", "LAFAYETTE", "LUKE", "SUBWAY"],
	},
	{
		class: "blue",
		title: "MICHAEL ___",
		items: ["CENTER", "JACKSON", "PLASTIC", "WAVE"],
	},
	{
		class: "purple",
		title: "FIRST HALF OF SIX-LETTER COUNTRIES",
		items: ["BRA", "CAN", "GUY", "PAN"],
	},
] as const

let tiles = document.getElementsByClassName("tile")
let submitButton = document.getElementById("submit-button")
let deselectAllButton = document.getElementById("deselect-all-button")
let shuffleButton = document.getElementById("shuffle-button")
let mistakes = document.getElementsByClassName("mistake")

let mistakesMade = 0
let guesses: string[] = []

let abortController = new AbortController()

function start() {
	abortController = new AbortController()

	function isButtonCollection(
		col: HTMLCollectionOf<Element>,
	): col is HTMLCollectionOf<HTMLButtonElement> {
		for (let e of col) {
			if (!(e instanceof HTMLButtonElement)) {
				return false
			}
		}
		return true
	}

	function isSpanCollection(
		col: HTMLCollectionOf<Element>,
	): col is HTMLCollectionOf<HTMLSpanElement> {
		for (let e of col) {
			if (!(e instanceof HTMLSpanElement)) {
				return false
			}
		}
		return true
	}

	if (!isButtonCollection(tiles)) {
		console.error(
			"Expected all tiles to be HTML button elements, but one or more isn't",
		)
		return
	}

	function getSelectedTiles(): HTMLButtonElement[] {
		return [...tiles].filter((tile) =>
			tile.classList.contains("selected"),
		) as HTMLButtonElement[]
	}

	function getRemainingTiles(): HTMLButtonElement[] {
		return [...tiles].filter(
			(tile) => !tile.classList.contains("matched"),
		) as HTMLButtonElement[]
	}

	if (!(shuffleButton instanceof HTMLButtonElement)) {
		console.error(
			"Expected shuffle button to be an HTML button element, but was:",
			shuffleButton,
		)
	} else {
		shuffleButton.addEventListener(
			"click",
			() => {
				let tileData = [...tiles].map((tile) => {
					return {
						classList: tile.classList.value,
						disabled: tile.disabled,
						textContent: tile.textContent,
					}
				})

				// Source - https://stackoverflow.com/a/12646864
				// Posted by Laurens Holst, modified by community. See post 'Timeline' for change history
				// Retrieved 2026-11-11, License - CC BY-SA 4.0

				/* Randomize array in-place using Durstenfeld shuffle algorithm */
				function shuffle(array: unknown[]) {
					for (let i = array.length - 1; i > 0; i--) {
						let j = Math.floor(Math.random() * (i + 1))
						let temp = array[i]
						array[i] = array[j]
						array[j] = temp
					}
				}

				shuffle(tileData)

				tileData.forEach((datum, i) => {
					let tile = tiles[i]

					tile.classList.value = datum.classList
					tile.disabled = datum.disabled
					tile.textContent = datum.textContent
				})
			},
			{ signal: abortController.signal },
		)
	}

	if (!(submitButton instanceof HTMLButtonElement)) {
		console.error(
			"Expected submit button to be an HTML button element, but was:",
			submitButton,
		)
		return
	}

	function reactivateRemainingTiles() {
		if (submitButton instanceof HTMLButtonElement) {
			submitButton.disabled = true
		}

		for (let tile of getRemainingTiles()) {
			tile.disabled = false
		}
	}

	if (!isSpanCollection(mistakes)) {
		console.error(
			"Expected all mistakes to be HTML span elements, but one or more isn't",
		)
		return
	}

	function isGameOver(): boolean {
		return mistakesMade >= mistakes.length
	}

	submitButton.addEventListener(
		"click",
		() => {
			if (isGameOver()) {
				window.alert("Can't make any more guesses")
				return
			}

			let selectedTiles = getSelectedTiles()

			if (selectedTiles.length < 4) {
				console.error(
					"Submit button shouldn't be clickable when fewer than 4 tiles are selected",
				)
				window.alert("Please select 4 tiles")
				return
			}

			let guess = selectedTiles
				.map((tile) => tile.textContent)
				.sort()
				.join()

			if (guesses.includes(guess)) {
				window.alert("Already made this guess...")
				return
			}

			guesses.push(guess)

			let matchingCatIdx = -1
			for (let [i, cat] of CATEGORIES.entries()) {
				if (cat.items.join() === guess) {
					matchingCatIdx = i
					break
				}
			}

			if (matchingCatIdx >= 0) {
				for (let tile of selectedTiles) {
					tile.classList.remove("selected")
					tile.classList.add("matched")
					tile.classList.add(CATEGORIES[matchingCatIdx].class)
					tile.disabled = true
				}

				reactivateRemainingTiles()

				window.alert("Good guess!")

				return
			}

			mistakes[mistakesMade].hidden = true
			++mistakesMade

			if (isGameOver()) {
				window.alert("Game over, you lose!")
			} else {
				window.alert("Wrong guess...")
			}
		},
		{ signal: abortController.signal },
	)

	for (let tile of tiles) {
		tile.addEventListener(
			"click",
			(ev) => {
				let target = ev.target

				if (!(target instanceof HTMLElement)) {
					console.error(
						"Expected tile click event target to be an HTML element, but was:",
						target,
					)
					return
				}

				if (target.classList.contains("matched")) {
					console.warn("Can't selected a tile that has already been matched")
					return
				}

				// Swap the tile from selected to deselected or vice versa
				if (target.classList.contains("selected")) {
					target.classList.add("deselected")
					target.classList.remove("selected")
				} else if (getSelectedTiles().length < 4) {
					target.classList.add("selected")
					target.classList.remove("deselected")
				}

				// Enable or disable the submit button if the right number of tiles
				// are selected
				if (getSelectedTiles().length >= 4) {
					submitButton.disabled = false

					for (let tile of getRemainingTiles()) {
						if (!tile.classList.contains("selected")) {
							tile.disabled = true
						}
					}
				} else {
					reactivateRemainingTiles()
				}
			},
			{ signal: abortController.signal },
		)
	}

	if (!(deselectAllButton instanceof HTMLButtonElement)) {
		console.error(
			"Expected deselect all button to be an HTML button element, but was:",
			deselectAllButton,
		)
		return
	}

	deselectAllButton.addEventListener(
		"click",
		() => {
			for (let tile of getRemainingTiles()) {
				tile.classList.add("deselected")
				tile.classList.remove("selected")
				tile.disabled = false
			}
			submitButton.disabled = true
		},
		{ signal: abortController.signal },
	)
}

function pause() {
	abortController.abort()
}

export { start, pause }
