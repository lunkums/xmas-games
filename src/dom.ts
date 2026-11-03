function setElementDisabled(element: HTMLElement | null, disabled: boolean) {
	if (!(element instanceof HTMLButtonElement)) {
		console.warn("Can't enable/disable element:", element)
		return
	}

	element.disabled = disabled
}

export default { setElementDisabled }
