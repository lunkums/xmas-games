import * as assert from "node:assert"
import * as fs from "node:fs"
import * as test from "node:test"
import * as key from "./key"

test.describe("key.CATEGORIES", () => {
	test.it(
		"should store all its categorical items in alphabetical order",
		() => {
			for (let cat of key.CATEGORIES) {
				let sorted = cat.items.toSorted()
				assert.deepStrictEqual(cat.items, sorted)
			}
		},
	)

	test.it("should match the clues on the frontend (HTML)", () => {
		let file = fs.readFileSync("index.html").toString()
		for (let item of key.CATEGORIES.flatMap((c) => c.items)) {
			assert.ok(file.includes(item))
		}
	})
})

test.describe("key.NAME_GAME", () => {
	test.it("should match the clues on the frontend (HTML)", () => {
		let file = fs.readFileSync("index.html").toString()
		for (let clue in key.NAME_GAME) {
			assert.ok(file.includes(clue))
		}
	})
})

test.describe("key.COUNTRY_MAP", () => {
	test.it("should return a valid index for each entry", () => {
		for (let [_, value] of Object.entries(key.COUNTRY_MAP)) {
			assert.ok(value >= 0 && value < key.COUNTRIES.length)
		}
	})
})

test.describe("key.FIRST_IMPRESSIONS", () => {
	test.it("should only reference images found on the web page", () => {
		let file = fs.readFileSync("index.html").toString()
		for (let [k, value] of Object.entries(key.FIRST_IMPRESSIONS)) {
			assert.ok(file.includes(k))
			assert.ok(file.includes(value))
		}
	})
})
