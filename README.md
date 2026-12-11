# InvoicePay — stablecoin invoice escrow with agent session keys

**Live on QDay Aevum Testnet (chain 44005)** · 12/12 tests passing ·
[Demo video](https://www.youtube.com/watch?v=K4PIZfJBEbg) ·
[Contract on explorer](https://explorer-test.qday.info/address/0x1E2667e6a89FA2cE94f2b074DaA8Fa4A96e851D3)

![Demo invoice #1 — full lifecycle on-chain: create, approve, escrow funding, release](docs/demo-lifecycle.png)

Invoice payments between strangers have a trust gap: the payer does not want
to pay before delivery, the merchant does not want to deliver before
payment. **InvoicePay** closes it with escrow on the QDay Aevum Testnet,
settling in **tUSD8** (the challenge's 6-decimal test stablecoin):

1. **Merchant issues an invoice** naming the payer, amount, due date, an
   optional auto-release window, and a hash of the off-chain invoice
   document (`memoHash`) so the on-chain record anchors the real document.
2. **Payer funds the escrow.** Tokens move into the contract, not to the
   merchant. A stranger cannot pay someone else's invoice, and an invoice
   cannot be paid twice or after its due date.
3. **Release on delivery.** The payer confirms and the merchant is paid
   exactly; or, if an auto-release window was set, the merchant claims
   after it passes.
4. **Dispute = freeze, refund = safe default.** Either side can freeze a
   paid invoice; the only way out of a dispute is the merchant refunding
   the payer. Money can return, never vanish.
5. **Agent session keys.** A payer can delegate a session key to an
   autonomous agent with a **hard spend cap and expiry enforced on-chain**.
   The agent pays invoices from the payer's allowance without ever holding
   the payer's main key or an unlimited approval — and the payer can revoke
   instantly. This is the agentic-payments primitive QDay is built for,
   with least-privilege controls instead of blind trust.

## Architecture

```
contracts/InvoiceEscrow.sol   escrow, disputes, session keys (no external deps)
contracts/MockUSD8.sol        6-decimal ERC-20 stand-in for local tests only
scripts/compile.js            solc-js compile -> build/*.json (ABI + bytecode)
scripts/deploy.js             deploy to Aevum Testnet (chain 44005)
test/invoice-escrow.test.js   12 end-to-end tests on a local Ganache EVM
web/index.html                minimal wallet interface (ethers v6)
```

Security: checks-effects-interactions throughout, a reentrancy lock on every
token-moving function, exact-amount transfers, custom errors, and no owner
or admin key that could redirect escrowed funds.

## Run it

```bash
npm install
node test/invoice-escrow.test.js     # 12 tests, local EVM, no funds needed
```

## Deploy to Aevum Testnet

1. Add QDay Aevum Testnet to your wallet: chain ID **44005**, RPC
   `https://rpc-test.qday.info`, currency tQDAY, explorer
   `https://explorer-test.qday.info`.
2. Claim testnet gas (tQDAY) and tUSD8 from https://faucet.qday.info
   (tUSD8 is already deployed at
   `0x456569838f1d43009A91ebA4263147Afd7233483`).
3. Deploy with a **testnet-only** key, read from the environment:

```bash
PRIVATE_KEY=0x... node scripts/deploy.js
```

4. Open `web/index.html`, paste the deployed contract address, connect the
   merchant wallet, create an invoice; connect the payer wallet, approve
   tUSD8 and pay; release or dispute. Every step is a visible transaction
   on the Aevum explorer.

## Test coverage

Invoice creation; stranger cannot pay; escrow funding without merchant
payment; double-pay reverts; exact release; dispute freeze + refund; agent
session pays within cap; cap enforced; revoked session cannot pay; expired
invoice cannot be paid; merchant cancel; auto-release after the window.

## Roadmap

- Confirmation-of-payee name registry so invoices show who you are paying.
- Partial payments and milestone releases for larger invoices.
- x402-style per-request agent payments using the same session-key caps.
- Mainnet deployment with the production stablecoin at QDay launch.

## License

MIT. Dependencies: ethers, ganache, solc (dev/test tooling only; the
contract itself has no external dependencies).

## Live deployment (Aevum Testnet, chain 44005)

- InvoiceEscrow: [`0x1E2667e6a89FA2cE94f2b074DaA8Fa4A96e851D3`](https://explorer-test.qday.info/address/0x1E2667e6a89FA2cE94f2b074DaA8Fa4A96e851D3)
- Demo invoice #1 full lifecycle on-chain: create → approve → escrow
  funding → release (tx links in SUBMISSION.md).
- Demo video: https://www.youtube.com/watch?v=K4PIZfJBEbg
