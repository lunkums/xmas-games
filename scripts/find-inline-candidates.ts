import * as fs from "fs"
import * as path from "path"
import * as proc from "process"
import * as util from "util"

let args = util.parseArgs({
	args: proc.argv.slice(2),
	options: {
		skip: { type: "string" },
	},
})

let srcPath = path.resolve(import.meta.dirname, "../src")
let tsFiles = fs.readdirSync(srcPath).filter((f) => f.endsWith(".ts"))

for (let tsFile of tsFiles) {
	if (args.values.skip && tsFile.includes(args.values.skip)) {
		console.log(`Skipping ${tsFile}`)
		continue
	}

	let filePath = path.resolve(srcPath, tsFile)
	let fileContents = fs.readFileSync(filePath).toString()

	console.log(`Inline function candidates in ${tsFile}:`)

	let funcNames = []

	let funcIdx = -1
	while ((funcIdx = fileContents.indexOf("function", funcIdx + 1)) !== -1) {
		let funcNameIdx = fileContents.indexOf(" ", funcIdx) + 1
		let leftParenIdx = fileContents.indexOf("(", funcNameIdx)
		let funcName = fileContents.substring(funcNameIdx, leftParenIdx)

		funcNames.push(funcName)
	}

	let singleUseFuncs = funcNames.filter((f) =>
		// Find number of invocations of the function in the source file
		{
			let invokeIdx = -1
			let numInvocations = -1
			while (
				(invokeIdx = fileContents.indexOf(`${f}(`, invokeIdx + 1)) !== -1
			) {
				++numInvocations
			}
			return numInvocations < 2
		},
	)

	console.log(singleUseFuncs)
}
