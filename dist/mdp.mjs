#!/usr/bin/env node
// src/daemon/main.ts
var VERSION = "0.0.0";
function main(argv) {
	console.log(`mdp daemon ${VERSION} (stub) ${argv.join(" ")}`.trim());
	return 0;
}
process.exitCode = main(process.argv.slice(2));
export { VERSION, main };
