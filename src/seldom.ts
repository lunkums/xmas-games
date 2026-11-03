import dom from "./dom"

let guessInput = document.getElementById("guess-input")
let goButton = document.getElementById("go-button")
let abortController = new AbortController()

// TODO: To calculate the score, use exponential decay.
// Determine the rank of the guess in the sorted list of guesses
// (where guesses are sorted from least to most Seldom)
// e.g. For [foo, bar, baz, bang] where "bang" is the most Seldom answer, bar = 1
// Then use `P(t) = 100 * 0.96^t` where t is the rank of the guess
// Since scores are whole numbers, either round or floor the answer.
// Ceil is a bad idea since this will prevent a score of 0 (i.e. a Seldom).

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
