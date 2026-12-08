// Deploy InvoiceEscrow to QDay Aevum Testnet (chain 44005).
// Usage: PRIVATE_KEY=0x... node scripts/deploy.js
// The key is read from the environment only and never printed or stored.
// Get testnet gas (tQDAY) and tUSD8 from https://faucet.qday.info first.
const { ethers } = require("ethers");
const { execSync } = require("child_process");
const path = require("path");

const RPC = process.env.AEVUM_RPC || "https://rpc-test.qday.info";
const TUSD8 = "0x456569838f1d43009A91ebA4263147Afd7233483"; // official test stablecoin

async function main() {
  if (!process.env.PRIVATE_KEY) {
    console.error("Set PRIVATE_KEY in the environment (testnet key only).");
    process.exit(1);
  }
  execSync("node scripts/compile.js", { cwd: path.join(__dirname, ".."), stdio: "inherit" });
  const artifact = require("../build/InvoiceEscrow.json");
  const provider = new ethers.JsonRpcProvider(RPC, 44005);
  const wallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider);
  console.log("deployer", wallet.address);
  console.log("balance tQDAY", ethers.formatEther(await provider.getBalance(wallet.address)));
  const escrow = await new ethers.ContractFactory(
    artifact.abi, artifact.bytecode, wallet).deploy(TUSD8);
  await escrow.waitForDeployment();
  const address = await escrow.getAddress();
  console.log("InvoiceEscrow deployed:", address);
  console.log("explorer: https://explorer-test.qday.info/address/" + address);
  console.log("tUSD8 token:", TUSD8);
}

main().catch((e) => { console.error(e); process.exit(1); });
