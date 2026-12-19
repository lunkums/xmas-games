import * as key from "./key"

let tiles = document.getElementsByClassName("tile")
let submitButton = document.querySelector<HTMLButtonElement>("#submit-button")!
let deselectAllButton = document.querySelector<HTMLButtonElement>(
	"#deselect-all-button",
)!
let shuffleButton = document.getElementById("shuffle-button")
let mistakes = document.getElementsByClassName("mistake")
let popup = document.querySelector<HTMLDialogElement>(
	"#connections dialog",
)! as HTMLDialogElement & { timeoutId: number | undefined }

let mistakesMade = 0
let categoriesGuessed = 0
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

	interface TileDatum {
		classList: string
		disabled: boolean
		textContent: string
	}

	function tileToDatum(tile: HTMLButtonElement): TileDatum {
		return {
			classList: tile.classList.value,
			disabled: tile.disabled,
			textContent: tile.textContent,
		}
	}

	function copyTileDatum(tile: HTMLButtonElement, datum: TileDatum) {
		tile.classList.value = datum.classList
		tile.disabled = datum.disabled
		tile.textContent = datum.textContent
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
				let tileData = [...tiles].map(tileToDatum).slice(categoriesGuessed * 4)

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
					copyTileDatum(tiles[i + categoriesGuessed * 4], datum)
				})
			},
			{ signal: abortController.signal },
		)
	}

	function reenableRemainingTiles() {
		submitButton.disabled = true
		deselectAllButton.disabled = true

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

	function displayPopup(message: string) {
		window.clearTimeout(popup.timeoutId)

		popup.textContent = message
		popup.show()

		popup.timeoutId = window.setTimeout(function () {
			popup.click()
		}, 3000)
	}

	popup.addEventListener(
		"click",
		function (this) {
			this.close()
		},
		{ signal: abortController.signal },
	)

	submitButton.addEventListener(
		"click",
		() => {
			if (isGameOver()) {
				displayPopup("Can't make any more guesses")
				return
			}

			let selectedTiles = getSelectedTiles()

			if (selectedTiles.length < 4) {
				console.error(
					"Submit button shouldn't be clickable when fewer than 4 tiles are selected",
				)
				displayPopup("Please select 4 tiles")
				return
			}

			let guess = selectedTiles.map((tile) => tile.textContent).sort()
			let guessStr = guess.join()

			if (guesses.includes(guessStr)) {
				displayPopup("Already guessed!")
				return
			}
			guesses.push(guessStr)

			// Check for a match or a close match
			let matchingCatIdx = -1
			let isOneAway = false
			for (let [i, cat] of key.CATEGORIES.entries()) {
				if (cat.items.filter((item) => guess.includes(item)).length === 3) {
					isOneAway = true
				}
				if (cat.items.join() === guessStr) {
					matchingCatIdx = i
					break
				}
			}

			if (matchingCatIdx >= 0) {
				let offsetIdx = categoriesGuessed * 4
				let { clazz, title, items } = key.CATEGORIES[matchingCatIdx]
				let gridRow = tiles[offsetIdx].parentElement!

				for (let tile of selectedTiles) {
					// Convert the tile into a matched tile
					tile.classList.remove("selected")
					tile.classList.add("matched")
					tile.classList.add(clazz)
					tile.disabled = true

					// Swap the matched tile with the corresponding tile in the last
					// free row, unless there's only one remaining row
					if (offsetIdx >= 12) {
						continue
					}

					let otherTile = tileToDatum(tiles[offsetIdx])
					copyTileDatum(tiles[offsetIdx], tileToDatum(tile))
					copyTileDatum(tile, otherTile)

					++offsetIdx
				}

				gridRow.classList.add(clazz)

				gridRow.querySelector<HTMLSpanElement>(".top")!.textContent = title
				gridRow.querySelector<HTMLSpanElement>(".bottom")!.textContent =
					items.join(", ")

				++categoriesGuessed

				reenableRemainingTiles()

				if (categoriesGuessed === 4) {
					displayPopup("You win!")
				} else {
					popup.close()
				}

				return
			}

			mistakes[mistakes.length - (mistakesMade + 1)].classList.add("hidden")
			++mistakesMade

			submitButton.disabled = true

			if (isGameOver()) {
				displayPopup("Next time")
			} else if (isOneAway) {
				displayPopup("One away...")
			} else {
				displayPopup("Not quite...")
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
					reenableRemainingTiles()
				}

				// Enable or disable the "Deselect All" button if one or more tiles
				// are selected
				deselectAllButton.disabled = getSelectedTiles().length < 1
			},
			{ signal: abortController.signal },
		)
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
			deselectAllButton.disabled = true
		},
		{ signal: abortController.signal },
	)
}

function pause() {
	abortController.abort()
}

export { pause, start }
