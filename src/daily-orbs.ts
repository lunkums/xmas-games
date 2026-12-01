// For testing: https://dailyorbs.com/2026-10-28

let puzzleHeaders: NodeListOf<HTMLButtonElement> = document.querySelectorAll(
	".orbs.puzzle-header",
)
let puzzles: NodeListOf<HTMLDivElement> =
	document.querySelectorAll(".orbs.puzzle")

let homeButtons: NodeListOf<HTMLElement> =
	document.querySelectorAll(".home-button")

function start() {
	console.log("Starting daily orbs")

	for (let puzzleLabel of puzzleHeaders) {
		puzzleLabel.addEventListener("click", function (this, _) {
			for (let header of puzzleHeaders) {
				header.classList.add("disabled")
			}

			for (let puzzle of puzzles) {
				puzzle.classList.add("disabled")
			}

			for (let e of this.ariaControlsElements ?? []) {
				e.classList.remove("disabled")
			}

			console.log()
		})
	}

	for (let homeButton of homeButtons) {
		homeButton.addEventListener("click", function (this, _) {
			for (let header of puzzleHeaders) {
				header.classList.remove("disabled")
			}

			for (let puzzle of puzzles) {
				puzzle.classList.add("disabled")
			}
		})
	}
}

function pause() {
	console.log("Pausing daily orbs")
}

export { pause, start }
