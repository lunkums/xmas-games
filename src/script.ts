import words from "./words.json"

let theAnswer = "happy"

let guessElement: HTMLElement | null = null
let guessRows: HTMLCollectionOf<Element>
let keyboardButtons: HTMLCollectionOf<Element>

let guessesMade = 0

function init() {
	guessElement = document.getElementById("guess")
	guessRows = document.getElementsByClassName("guess-row")
	keyboardButtons = document.getElementsByClassName("keyboard-button")

	for (let keyboardButton of keyboardButtons) {
		function getGuess(): string {
			return guessElement?.innerText ?? ""
		}

		function setGuess(guess: string) {
			if (guess.length > 5) {
				console.warn("The guess may not exceed 5 letters")
				return
			}

			if (guessElement?.innerText === undefined) {
				console.error("Guess element should have innerText")
				return
			}

			guessElement.innerText = guess
		}

		switch (keyboardButton.textContent) {
			case "ENTER":
				keyboardButton.addEventListener("click", (_) => {
					function getMaxGuesses(): number {
						return guessRows.length
					}

					if (guessesMade >= getMaxGuesses()) {
						console.warn("Can't make any more guesses")
						return
					}

					let guessLower = getGuess().toLowerCase()

					if (guessLower.length < 5) {
						alert("Not enough letters")
						return
					}

					if (words.indexOf(guessLower) < 0) {
						alert("Not in word list")
						return
					}

					let guessRow = guessRows[guessesMade]

					if (!(guessRow instanceof HTMLDivElement)) {
						console.error("Unexpected element type", guessRow)
						return
					}

					let i = 0
					let letters = theAnswer

					for (let child of guessRow.children) {
						// Set the letter
						let letter = guessLower[i]

						child.textContent = letter.toUpperCase()

						// Set the clue for the letter
						let className = "absent"
						if (theAnswer[i] === letter) {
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
					setGuess("")

					// Check for a winning guess
					if (guessLower === theAnswer) {
						guessesMade = getMaxGuesses()
						setTimeout(() => {
							alert("Great")
						}, 0)
						return
					}
				})
				break
			case "BACK":
				keyboardButton.addEventListener("click", (_) => {
					if (getGuess().length <= 0) {
						console.warn("Can't remove any more letters from the guess")
						return
					}

					setGuess(getGuess().substring(0, getGuess().length - 1))
				})
				break
			default:
				keyboardButton.addEventListener("click", (ev) => {
					let target = ev.target

					if (!(target instanceof HTMLButtonElement)) {
						console.warn("Event target should be a button:", target)
						return
					}

					if (getGuess.length >= 5) {
						console.warn("Can't add any more letters to the guess")
						return
					}

					setGuess(getGuess() + target.textContent.substring(0, 1).toUpperCase())
				})
				break
		}
	}
}

init()
