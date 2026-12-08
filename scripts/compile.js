// Compile contracts with solc-js. Usage: node scripts/compile.js
const fs = require("fs");
const path = require("path");
const solc = require("solc");

const root = path.join(__dirname, "..");
const sources = {};
for (const file of ["InvoiceEscrow.sol", "MockUSD8.sol"]) {
  sources[file] = { content: fs.readFileSync(path.join(root, "contracts", file), "utf8") };
}
const input = {
  language: "Solidity",
  sources,
  settings: {
    optimizer: { enabled: true, runs: 200 },
    outputSelection: { "*": { "*": ["abi", "evm.bytecode.object"] } },
  },
};
const out = JSON.parse(solc.compile(JSON.stringify(input)));
const errors = (out.errors || []).filter((e) => e.severity === "error");
if (errors.length) {
  for (const e of errors) console.error(e.formattedMessage);
  process.exit(1);
}
fs.mkdirSync(path.join(root, "build"), { recursive: true });
for (const [file, contracts] of Object.entries(out.contracts)) {
  for (const [name, artifact] of Object.entries(contracts)) {
    fs.writeFileSync(
      path.join(root, "build", `${name}.json`),
      JSON.stringify({ abi: artifact.abi, bytecode: "0x" + artifact.evm.bytecode.object }, null, 2));
    console.log(`compiled ${name} (${artifact.evm.bytecode.object.length / 2} bytes)`);
  }
}
