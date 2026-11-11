import * as fuzzy from "./fuzzy"
import * as test from "node:test"
import * as assert from "node:assert"
import * as songs from "./songs"

const SONGS = songs.LIST.map((s) => s.title)

test.describe(fuzzy.search.name, () => {
	test.it(`should match "making believe" to "I'm Making Believe"`, () => {
		let results = fuzzy.search("making believe", SONGS)
		assert.strictEqual(results.length, 1, "expected exactly one result")
		assert.strictEqual(results[0], "I'm Making Believe")
	})

	test.it(`shouldn't match "big girls" to "big ears"`, () => {
		let results = fuzzy.search("big girls", SONGS)
		assert.strictEqual(results.includes("Big Ears"), false)
	})

	// Will support aliases instead
	test.it.skip(
		`should match "big girls dont cry" to "Big Girls Don't Cry (Personal)"`,
		() => {
			let results = fuzzy.search("big girls dont cry", SONGS)
			assert.strictEqual(results.length, 1, "expected exactly one result")
			assert.strictEqual(results[0], "Big Girls Don't Cry (Personal)")
		},
	)

	test.it(`should match "sugar pie honey" to "Sugar Pie, Honey Bunch"`, () => {
		let results = fuzzy.search("sugar pie honey", ["Sugar Pie, Honey Bunch"])
		assert.strictEqual(results.length, 1, "expected exactly one result")
	})
})
