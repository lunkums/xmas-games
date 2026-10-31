import words from "./words.json"

let theWord = "happy"

let guessRows: HTMLCollectionOf<Element>
let keyboardButtons: HTMLCollectionOf<Element>

let guessesMade = 0

function wordle() {
	guessRows = document.getElementsByClassName("guess-row")
	keyboardButtons = document.getElementsByClassName("keyboard-button")

	function canMakeGuesses(): boolean {
		return guessesMade < guessRows.length
	}

	for (let keyboardButton of keyboardButtons) {
		switch (keyboardButton.textContent) {
			case "ENTER":
				keyboardButton.addEventListener("click", (_) => {
					if (!canMakeGuesses()) {
						console.warn("Can't make any more guesses")
						return
					}

					let guessRow = guessRows[guessesMade]

					if (!(guessRow instanceof HTMLDivElement)) {
						console.error("Unexpected element type", guessRow)
						return
					}

					let guessLower = ""
					for (let child of guessRow.children) {
						guessLower += child.textContent.toLowerCase()
					}
					guessLower = guessLower.substring(0, 5)

					if (guessLower.length < 5) {
						alert("Not enough letters")
						return
					}

					if (words.indexOf(guessLower) < 0) {
						alert("Not in word list")
						return
					}

					let i = 0
					let letters = theWord

					for (let child of guessRow.children) {
						// Set the letter
						let letter = guessLower[i]

						child.textContent = letter.toUpperCase()

						// Set the clue for the letter
						let className = "absent"
						if (theWord[i] === letter) {
							className = "correct"
						} else if (letters.indexOf(letter) >= 0) {
							className = "present"
							letters = letters.replace(letter, "")
						}

						child.className = className

						// Update the keyboard to reflect clues
						for (let keyboardButton of keyboardButtons) {
							if (keyboardButton.textContent.toLowerCase() !== letter) {
								continue
							}

							if (
								keyboardButton.classList.contains("correct") ||
								keyboardButton.classList.contains("absent")
							) {
								continue
							}

							if (className === "correct") {
								keyboardButton.classList.remove("present")
							}

							keyboardButton.classList.add(className)
						}

						i += 1
						if (i >= 5) {
							break
						}
					}

					guessesMade += 1

					// Check for a winning guess
					if (guessLower === theWord) {
						guessesMade = guessRows.length
						setTimeout(() => {
							alert("Great")
						}, 0)
						return
					}
				})
				break
			case "BACK":
				keyboardButton.addEventListener("click", (_) => {
					if (!canMakeGuesses()) {
						console.warn("Can't make any more guesses")
						return
					}

					// Determine the last non-empty letter column of the current guess row
					let i = -1
					let guessRow = guessRows[guessesMade]
					for (let child of guessRow.children) {
						if (child.textContent.length <= 0) {
							break
						}
						++i
					}

					if (i < 0) {
						console.warn("Can't remove any more letters from the guess")
						return
					}

					guessRow.children[i].textContent = ""
				})
				break
			default:
				// Player wants to add a letter to the guess
				keyboardButton.addEventListener("click", (ev) => {
					if (!canMakeGuesses()) {
						console.warn("Can't make any more guesses")
						return
					}

					let target = ev.target

					if (!(target instanceof Element)) {
						console.warn("Event target should be an element:", target)
						return
					}

					for (let child of guessRows[guessesMade].children) {
						if (child.textContent.length <= 0) {
							child.textContent = target.textContent.substring(0, 1)
							return
						}
					}

					console.warn("Can't add any more letters to the guess")
				})
				break
		}
	}
}

wordle()
