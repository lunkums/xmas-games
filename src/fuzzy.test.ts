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

	test.it(`should match "maknig beleve" to "I'm Making Believe"`, () => {
		let results = fuzzy.search("maknig beleve", SONGS)
		assert.strictEqual(results.length, 1, "expected exactly one result")
		assert.strictEqual(results[0], "I'm Making Believe")
	})

	test.it.skip(
		`should match "big girls dont cry" to "Big Girls Don't Cry (Personal)"`,
		() => {
			let results = fuzzy.search("big girls dont cry", SONGS)
			assert.strictEqual(results.length, 1, "expected exactly one result")
			assert.strictEqual(results[0], "Big Girls Don't Cry (Personal)")
		},
	)
})
