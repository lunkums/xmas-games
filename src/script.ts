import * as conn from "./connections"
import * as orbs from "./daily-orbs"
import * as seldom from "./seldom"
import * as wordle from "./wordle"

enum GameMode {
	None = 0,

	Wordle,
	Connections,
	DailyOrbs,
	Seldom,

	First = Wordle,
	Last = Seldom,
}

const GAME_MODE_NAME = [
	"Hello ;)",
	"wordle",
	"connections",
	"daily orbs",
	"seldom",
] as const

let currentGameHeading = document.querySelector<HTMLHeadingElement>(
	"#current-game-heading",
)!

let wordleDiv = document.getElementById("wordle")
let connectionsDiv = document.getElementById("connections")
let dailyOrbsDiv = document.getElementById("daily-orbs")
let seldomDiv = document.getElementById("seldom")

let prevGameButton = document.getElementById("prev-game-button")
let nextGameButton = document.getElementById("next-game-button")
let gameMode = GameMode.None

start()

function start() {
	function setElementHidden(element: HTMLElement | null, hidden: boolean) {
		if (element === null) {
			return
		}

		element.hidden = hidden
	}

	function setElementDisabled(element: HTMLElement | null, disabled: boolean) {
		if (!(element instanceof HTMLButtonElement)) {
			console.warn("Can't enable/disable element:", element)
			return
		}

		element.disabled = disabled
	}

	function setGameMode(nextGameMode: GameMode) {
		if (nextGameMode > GameMode.Last) {
			console.warn("Already at the last game")
			return
		}

		if (nextGameMode < GameMode.First) {
			console.warn("Already at the first game")
			return
		}

		if (nextGameMode === gameMode) {
			console.warn("Already on game mode:", GameMode[nextGameMode])
			return
		}

		// For switch-case readability
		const fallthrough = undefined

		// Exit previous game mode
		switch (gameMode) {
			case GameMode.None:
				console.debug(
					"Nothing to do when exiting game mode:",
					GameMode[gameMode],
				)
				break
			case GameMode.Wordle:
				wordle.pause()
				setElementHidden(wordleDiv, true)
				fallthrough
			case GameMode.First:
				setElementDisabled(prevGameButton, false)
				break
			case GameMode.Connections:
				conn.pause()
				setElementHidden(connectionsDiv, true)
				break
			case GameMode.DailyOrbs:
				orbs.pause()
				setElementHidden(dailyOrbsDiv, true)
				break
			case GameMode.Seldom:
				seldom.pause()
				setElementHidden(seldomDiv, true)
				fallthrough
			case GameMode.Last:
				setElementDisabled(nextGameButton, false)
				break
		}

		gameMode = nextGameMode

		currentGameHeading.textContent = GAME_MODE_NAME[gameMode]

		// Enter next game mode
		switch (gameMode) {
			case GameMode.None:
				console.error(
					`Can't enter game mode: ${GameMode[gameMode]}, ` +
						"entering first game mode instead",
				)
				fallthrough
			case GameMode.Wordle:
				wordle.start()
				setElementHidden(wordleDiv, false)
				fallthrough
			case GameMode.First:
				setElementDisabled(prevGameButton, true)
				break
			case GameMode.Connections:
				conn.start()
				setElementHidden(connectionsDiv, false)
				break
			case GameMode.DailyOrbs:
				orbs.start()
				setElementHidden(dailyOrbsDiv, false)
				break
			case GameMode.Seldom:
				seldom.start()
				setElementHidden(seldomDiv, false)
				fallthrough
			case GameMode.Last:
				setElementDisabled(nextGameButton, true)
				break
		}
	}

	if (prevGameButton instanceof Element) {
		prevGameButton.addEventListener("click", (ev) => {
			ev.preventDefault()

			setGameMode(gameMode - 1)
		})
	} else {
		console.error('"Switch to previous game" button was not registered')
	}

	if (nextGameButton instanceof Element) {
		nextGameButton.addEventListener("click", (ev) => {
			ev.preventDefault()

			setGameMode(gameMode + 1)
		})
	} else {
		console.error('"Switch to next game" button was not registered')
	}

	document.addEventListener("keydown", (ev) => {
		let target = ev.target

		// Prevent arrow keys from switching the game mode while an editable text field
		// is focused (allowing users to navigate the text field with arrow keys
		// without accidentally switching the game mode)
		if (
			target instanceof HTMLElement &&
			(target.isContentEditable || target.matches("input, textarea, select"))
		) {
			return
		}

		if (ev.key === "ArrowLeft") {
			setGameMode(gameMode - 1)
		}
		if (ev.key === "ArrowRight") {
			setGameMode(gameMode + 1)
		}
	})

	setGameMode(GameMode.Wordle)

	// Debug set mode
	//setGameMode(GameMode.Connections)
}
