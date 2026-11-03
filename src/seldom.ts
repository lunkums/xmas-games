import dom from "./dom"

let guessInput = document.getElementById("guess-input")
let goButton = document.getElementById("go-button")
let abortController = new AbortController()

function start() {
	abortController = new AbortController()

	if (guessInput instanceof HTMLInputElement) {
		guessInput.addEventListener(
			"input",
			(_) => {
				dom.setElementDisabled(goButton, guessInput.value.trim() === "")
			},
			{ signal: abortController.signal },
		)
	} else {
		console.error('"Go" button was not registered')
	}
}

function pause() {
	abortController.abort()
}

export default { start, pause }
