import words from "./words.json"

let theWord = "happy"

const WORD_SET = new Set(words)

let guessRows = document.getElementsByClassName("guess-row")
let keyboardButtons = document.getElementsByClassName("keyboard-button")
let wordleDiv = document.querySelector<HTMLDivElement>("#wordle")!
let dialogTemplate =
	wordleDiv.querySelector<HTMLTemplateElement>("#dialog-prefab")!
let dialogs: HTMLDialogElement[] = []
let guessesMade = 0
let abortController = new AbortController()
let winMessage = ""
let isRound2 = false

function start() {
	abortController = new AbortController()

	function isGameOver(): boolean {
		return guessesMade >= guessRows.length
	}

	function setGuessRowLetter(
		element: Element,
		letter: string,
		className: string = "",
	) {
		element.classList.remove("filled")
		element.textContent = letter
		if (className.length > 0) {
			element.classList.add(className)
		}
	}

	function handleLetterPressed(letter: string) {
		if (isGameOver()) {
			console.warn("Can't make any more guesses")
			return
		}

		// Fill the first empty column with the letter
		for (let child of guessRows[guessesMade].children) {
			if (child.textContent.length <= 0) {
				setGuessRowLetter(child, letter, "filled")
				return
			}
		}

		console.warn("Can't add any more letters to the guess")
	}

	function handleBackspacePressed() {
		if (isGameOver()) {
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

		setGuessRowLetter(guessRow.children[i], "")
	}

	function displayPopup(message: string, onPopupClose = function () {}) {
		let clone = dialogTemplate.content.cloneNode(true) as HTMLElement

		type Popup = HTMLDialogElement & {
			onPopupClose: () => void
			timeoutId: number
		}
		let dialog = clone.querySelector("dialog")! as Popup

		function closeOldestDialog() {
			let dialog = dialogs.pop()!
			dialog.close()
		}

		dialog.timeoutId = window.setTimeout(closeOldestDialog, 3000)
		dialog.textContent = message
		dialog.onPopupClose = onPopupClose

		dialog.addEventListener("close", function (this: Popup) {
			window.clearTimeout(this.timeoutId)
			this.remove()

			// Reposition remaining dialogs
			for (let i = 0; i < dialogs.length; ++i) {
				dialogs[i].style.top = `${4.5 + i * 3}em`
			}

			this.onPopupClose()
		})
		dialog.addEventListener("click", function (this) {
			let index = dialogs.indexOf(this)

			if (index >= 0) {
				dialogs.splice(index, 1)
			}

			this.close()
		})

		wordleDiv.append(dialog)

		if (dialogs.length === 3) {
			closeOldestDialog()
		}
		dialogs.unshift(dialog)
		dialog.style.top = `${4.5 + (dialogs.length - 1) * 3}em`

		dialog.show()
	}

	function startRound2() {
		for (let letter of wordleDiv.querySelectorAll(".guess-letter")) {
			letter.classList.remove("absent", "present", "correct", "filled")
			letter.textContent = ""
		}

		for (let button of wordleDiv.querySelectorAll(".keyboard-button")) {
			button.classList.remove("absent", "present", "correct")
		}

		guessesMade = 0
		theWord = "twain"

		isRound2 = true
	}

	function handleEnterPressed() {
		if (isGameOver()) {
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
			displayPopup("Not enough letters")
			return
		}

		if (!WORD_SET.has(guessLower)) {
			displayPopup("Not in word list")
			return
		}

		let i = 0
		let letters = theWord

		for (let child of guessRow.children) {
			// Set the letter
			let letter = guessLower[i]

			// Set the clue for the letter
			let className = "absent"
			if (theWord[i] === letter) {
				className = "correct"
				letters = letters.replace(letter, "")
			} else if (letters.includes(letter)) {
				className = "present"
				letters = letters.replace(letter, "")
			}

			child.textContent = letter.toUpperCase()
			setGuessRowLetter(child, letter.toUpperCase(), className)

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

		// Check for and announce a correct guess
		if (guessLower === theWord) {
			const WIN_MESSAGES = [
				"Genius",
				"Magnificent",
				"Impressive",
				"Splendid",
				"Great",
				"Phew",
			] as const
			let messageIdx =
				Math.min(Math.max(1, guessesMade), WIN_MESSAGES.length) - 1

			winMessage = WIN_MESSAGES[messageIdx]
			guessesMade = guessRows.length

			displayPopup(winMessage, function () {
				if (!isRound2) {
					displayPopup("Ready for round 2?", startRound2)
				}
			})
		}
		// Reveal the word if the player runs out of guesses
		else if (isGameOver()) {
			displayPopup(theWord.toUpperCase(), function () {
				if (!isRound2) {
					displayPopup("Ready for round 2?", startRound2)
				}
			})
		}
	}

	// Add event handler for physical keyboard buttons
	document.addEventListener(
		"keydown",
		(ev) => {
			// Process commands and shortcuts as normal
			if (ev.ctrlKey || ev.altKey || ev.metaKey) {
				return
			}

			ev.preventDefault()

			let keyUpper = ev.key.toUpperCase()

			switch (keyUpper) {
				case "BACKSPACE":
					handleBackspacePressed()
					break
				case "ENTER":
					handleEnterPressed()
					break
				case "A":
				case "B":
				case "C":
				case "D":
				case "E":
				case "F":
				case "G":
				case "H":
				case "I":
				case "J":
				case "K":
				case "L":
				case "M":
				case "N":
				case "O":
				case "P":
				case "Q":
				case "R":
				case "S":
				case "T":
				case "U":
				case "V":
				case "W":
				case "X":
				case "Y":
				case "Z":
					handleLetterPressed(keyUpper)
					break
				default:
					console.debug("Ignoring key press:", ev.key)
					break
			}
		},
		{ signal: abortController.signal },
	)

	// Add event handler for on-screen keyboard buttons
	for (let keyboardButton of keyboardButtons) {
		switch (keyboardButton.textContent.trim()) {
			case "ENTER":
				keyboardButton.addEventListener(
					"click",
					(ev) => {
						// Must prevent default otherwise "Enter" will be registered twice
						// when dismissing an alert
						ev.preventDefault()

						handleEnterPressed()
					},
					{ signal: abortController.signal },
				)
				break
			case "BACK":
				keyboardButton.addEventListener(
					"click",
					(ev) => {
						// Prevent default for consistency with "ENTER" button
						ev.preventDefault()

						handleBackspacePressed()
					},
					{ signal: abortController.signal },
				)
				break
			default:
				// Player wants to add a letter to the guess
				keyboardButton.addEventListener(
					"click",
					(ev) => {
						// Prevent default for consistency with "ENTER" button
						ev.preventDefault()

						let target = ev.target

						if (!(target instanceof Element)) {
							console.warn("Event target should be an element:", target)
							return
						}

						handleLetterPressed(target.textContent.substring(0, 1))
					},
					{ signal: abortController.signal },
				)
				break
		}
	}
}

function pause() {
	abortController.abort()
}

export { pause, start }
