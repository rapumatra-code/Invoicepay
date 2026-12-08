// End-to-end tests on a local Ganache EVM. Usage: node test/invoice-escrow.test.js
const assert = require("assert");
const ganache = require("ganache");
const { ethers } = require("ethers");
const { execSync } = require("child_process");
const path = require("path");

execSync("node scripts/compile.js", { cwd: path.join(__dirname, ".."), stdio: "inherit" });
const escrowArtifact = require("../build/InvoiceEscrow.json");
const tokenArtifact = require("../build/MockUSD8.json");

let passed = 0;
async function test(name, fn) {
  await fn();
  passed += 1;
  console.log(`ok ${passed} - ${name}`);
}
async function expectRevert(promise, label) {
  try {
    const tx = await promise;
    if (tx && typeof tx.wait === "function") await tx.wait();
  } catch (e) {
    return;
  }
  throw new Error(`expected revert: ${label}`);
}

async function main() {
  const ganacheProvider = ganache.provider({ miner: { timestampIncrement: 10 } });
  const provider = new ethers.BrowserProvider(ganacheProvider);
  const [merchant, payer, agent, stranger] = await Promise.all(
    [0, 1, 2, 3].map((i) => provider.getSigner(i)));
  const merchantAddr = await merchant.getAddress();
  const payerAddr = await payer.getAddress();
  const agentAddr = await agent.getAddress();

  const token = await new ethers.ContractFactory(
    tokenArtifact.abi, tokenArtifact.bytecode, merchant).deploy();
  const escrow = await new ethers.ContractFactory(
    escrowArtifact.abi, escrowArtifact.bytecode, merchant)
    .deploy(await token.getAddress());
  const escrowAddr = await escrow.getAddress();
  const USD = (n) => BigInt(Math.round(n * 1e6));
  await token.mint(payerAddr, USD(10_000));
  await token.connect(payer).approve(escrowAddr, USD(10_000));

  const now = (await provider.getBlock("latest")).timestamp;
  const memo = ethers.keccak256(ethers.toUtf8Bytes("invoice-001 pdf"));

  await test("merchant creates an invoice", async () => {
    await escrow.connect(merchant).createInvoice(
      payerAddr, USD(250), now + 3600, 0, memo);
    const inv = await escrow.invoices(1);
    assert.equal(inv.merchant, merchantAddr);
    assert.equal(inv.amount, USD(250));
    assert.equal(Number(inv.status), 1); // Open
  });

  await test("stranger cannot pay someone else's invoice", async () => {
    await expectRevert(escrow.connect(stranger).payInvoice(1), "not payer");
  });

  await test("payer funds escrow; merchant balance unchanged until release", async () => {
    await escrow.connect(payer).payInvoice(1);
    assert.equal(await token.balanceOf(escrowAddr), USD(250));
    assert.equal(await token.balanceOf(merchantAddr), 0n);
  });

  await test("double payment reverts", async () => {
    await expectRevert(escrow.connect(payer).payInvoice(1), "wrong status");
  });

  await test("payer release pays the merchant exactly", async () => {
    await escrow.connect(payer).releaseInvoice(1);
    assert.equal(await token.balanceOf(merchantAddr), USD(250));
    assert.equal(await token.balanceOf(escrowAddr), 0n);
  });

  await test("dispute freezes, merchant refund returns funds to payer", async () => {
    await escrow.connect(merchant).createInvoice(payerAddr, USD(100), now + 3600, 0, memo);
    await escrow.connect(payer).payInvoice(2);
    await escrow.connect(payer).disputeInvoice(2);
    await expectRevert(escrow.connect(payer).releaseInvoice(2), "disputed");
    const before = await token.balanceOf(payerAddr);
    await escrow.connect(merchant).refundInvoice(2);
    assert.equal(await token.balanceOf(payerAddr), before + USD(100));
  });

  await test("agent session key pays within its cap", async () => {
    await escrow.connect(payer).grantSession(agentAddr, USD(300), now + 3600);
    await escrow.connect(merchant).createInvoice(payerAddr, USD(200), now + 3600, 0, memo);
    await escrow.connect(agent).payInvoiceAsAgent(3, payerAddr);
    assert.equal(await escrow.sessionRemaining(payerAddr, agentAddr), USD(100));
  });

  await test("agent session cap is enforced", async () => {
    await escrow.connect(merchant).createInvoice(payerAddr, USD(150), now + 3600, 0, memo);
    await expectRevert(
      escrow.connect(agent).payInvoiceAsAgent(4, payerAddr), "cap exceeded");
  });

  await test("revoked session cannot pay", async () => {
    await escrow.connect(payer).revokeSession(agentAddr);
    await escrow.connect(merchant).createInvoice(payerAddr, USD(50), now + 3600, 0, memo);
    await expectRevert(
      escrow.connect(agent).payInvoiceAsAgent(5, payerAddr), "revoked");
  });

  await test("expired invoice cannot be paid", async () => {
    const t10 = (await provider.getBlock("latest")).timestamp;
    await escrow.connect(merchant).createInvoice(payerAddr, USD(10), t10 + 30, 0, memo);
    for (let i = 0; i < 5; i++) {
      await ganacheProvider.request({ method: "evm_mine", params: [] });
    }
    await expectRevert(escrow.connect(payer).payInvoice(6), "expired");
  });

  await test("merchant cancels an open invoice", async () => {
    await escrow.connect(merchant).createInvoice(
      payerAddr, USD(10), now + 7200, 0, memo);
    await escrow.connect(merchant).cancelInvoice(7);
    assert.equal(Number((await escrow.invoices(7)).status), 6); // Cancelled
  });

  await test("auto-release after the release window", async () => {
    const t = (await provider.getBlock("latest")).timestamp;
    await (await escrow.connect(merchant).createInvoice(payerAddr, USD(75), t + 600, 60, memo)).wait();
    await (await escrow.connect(payer).payInvoice(8)).wait();
    await expectRevert(escrow.connect(merchant).releaseInvoice(8), "too early");
    for (let i = 0; i < 80; i++) {
      await ganacheProvider.request({ method: "evm_mine", params: [] });
    }
    const before = await token.balanceOf(merchantAddr);
    await (await escrow.connect(merchant).releaseInvoice(8, { gasLimit: 200000 })).wait();
    assert.equal(await token.balanceOf(merchantAddr), before + USD(75));
  });

  console.log(`\n${passed} tests passed`);
}

main().catch((e) => { console.error(e); process.exit(1); });
