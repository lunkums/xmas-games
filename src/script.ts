import wordle from "./wordle"

let prevGameButton = document.getElementById("prev-game-button")
let nextGameButton = document.getElementById("next-game-button")

function start() {
	prevGameButton?.addEventListener("click", (_) => {
		console.log("Switching to previous game")
	})
	nextGameButton?.addEventListener("click", (_) => {
		console.log("Switching to next game")
	})

	// The default game is Wordle
	wordle.start()
}

start()
