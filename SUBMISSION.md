# InvoicePay — submission pack

Hackathon: Aevum Builder Challenge #1 (DoraHacks)
https://dorahacks.io/hackathon/qday/detail
Deadline: **11 Des 2026 15:00 WIB** (08:00 UTC). Pool US$1,500 USDT
(1st $800 / 2nd $500 / 3rd $200). Demo Day 15 Des 13:00 WIB — top 5 present
live on a video call (pre-recorded video cannot replace attendance).

## Status (updated 9 Des 2026)

- Contract + interface + 12/12 local EVM tests: **done**.
- Repo publik: https://github.com/rapumatra-code/invoicepay
- **Live on Aevum Testnet (chain 44005):** InvoiceEscrow
  `0x1E2667e6a89FA2cE94f2b074DaA8Fa4A96e851D3` — deployed 8 Des 2026,
  demo invoice #1 ran the full lifecycle on-chain (create → approve →
  escrow funding → release; tx links below).
- **Demo video:** https://www.youtube.com/watch?v=K4PIZfJBEbg
  (English AI narration, disclosed in the video and its description).
- **BUIDL submitted** on DoraHacks (Invoice Payments track) on
  8 Des 2026, before the 11 Des 15:00 WIB deadline.
- Wallet testnet (demo only): `0x80cf744C84A8AE2955d4cC3E799Bb8C8dEE039eE`

## How it was shipped (history)

1. Faucet GRATIS via Discord resmi QDay: 1 tQDAY + 5 tUSD8 claimed
   8 Des 2026, no mainnet-balance check, testnet tokens only.
2. Deployed from a testnet-only wallet via scripts/deploy.js to chain
   44005; demo invoice #1 completed on-chain (links below).
3. BUIDL submitted on DoraHacks with the description below, contract
   address, explorer links, and the demo video above.

## Description (copy-paste)

InvoicePay closes the trust gap in stablecoin invoice payments on QDay
Aevum Testnet. A merchant issues an invoice naming the payer, amount, due
date and a hash of the off-chain invoice document; the payer funds tUSD8
into escrow instead of paying the merchant directly; funds release exactly
on delivery confirmation (or after an auto-release window), either side can
freeze a paid invoice in a dispute, and the only exit from a dispute is a
refund to the payer — money can return, never vanish. For agentic payments,
a payer can delegate a session key to an autonomous agent with a hard spend
cap and expiry enforced on-chain, revocable instantly, so agents pay
invoices without holding the payer's main key or an unlimited allowance.
The contract has no external dependencies, uses checks-effects-interactions
and a reentrancy lock, and is covered by 12 end-to-end tests on a local EVM
(invoice lifecycle, dispute/refund, session-cap enforcement, expiry,
auto-release). A minimal wallet interface is included in web/index.html.

## Deployed + demo on-chain (8 Des 2026)

- Faucet Discord diklaim Rama: 1 tQDAY + 5 tUSD8 ke
  `0x80cf744C84A8AE2955d4cC3E799Bb8C8dEE039eE` (saldo terverifikasi on-chain).
- **InvoiceEscrow:** `0x1E2667e6a89FA2cE94f2b074DaA8Fa4A96e851D3`
  https://explorer-test.qday.info/address/0x1E2667e6a89FA2cE94f2b074DaA8Fa4A96e851D3
- tUSD8 token: `0x456569838f1d43009A91ebA4263147Afd7233483`
- Deploy tx: https://explorer-test.qday.info/tx/0xa215f82f2a106e616a52233caba5bfabff0f2fb6245926fdbf4b7eeba5c725ec
- Demo invoice #1 (1 tUSD8, merchant=payer=wallet demo):
  - createInvoice: https://explorer-test.qday.info/tx/0x573acc08b2e45f0f79242ca8c95394bea16674edc6797ca9f9b676c8696eeb64
  - approve: https://explorer-test.qday.info/tx/0x3d09ac635de8aaa7c80f7c4a921062565ddf413dd1bab097463833f974a3eb9e
  - payInvoice (escrow funded, saldo kontrak 1 tUSD8): https://explorer-test.qday.info/tx/0x16f48f44d79cafdd08386d6b23d072500508f52951b11c6d38caf160261af61d
  - releaseInvoice (status akhir Released): https://explorer-test.qday.info/tx/0xb15bdd20184e6c6b92c2106983c3785f3fce278c6307a0f1cbe8e31ebf56e8f1
- Sisa saldo demo: 5 tUSD8, ~0,998 tQDAY.

## BUIDL paste-ready

- Title: `InvoicePay — stablecoin invoice escrow with agent session keys`
- Short: `Merchant invoices, payer-funded tUSD8 escrow, release on delivery, dispute-freeze with refund-only exit, and capped/expiring agent session keys — live on QDay Aevum Testnet.`
- GitHub: https://github.com/rapumatra-code/invoicepay
- Contract: https://explorer-test.qday.info/address/0x1E2667e6a89FA2cE94f2b074DaA8Fa4A96e851D3
- Description: pakai teks Description di atas, tambahkan paragraf:
  `Live on Aevum Testnet (chain 44005): InvoiceEscrow at 0x1E2667e6a89FA2cE94f2b074DaA8Fa4A96e851D3. Demo invoice #1 ran the full lifecycle on-chain — create, approve, escrow funding (1 tUSD8 held by the contract), release — with every transaction visible on the explorer (links in the repo SUBMISSION.md).`

## Demo video (8 Des 2026)

- **YouTube:** https://www.youtube.com/watch?v=K4PIZfJBEbg
- `demo-video.mp4` lokal: 2:23, 1920x1080, narasi AI Inggris dengan disclosure
  di awal video + deskripsi YouTube. Layar: alur escrow, render antarmuka
  web/index.html, data deployment explorer (kontrak/tx asli), session keys,
  hasil tes 12/12 yang dijalankan ulang saat pembuatan video.
- Judul YouTube: `InvoicePay — stablecoin invoice escrow with agent session keys | Aevum Builder Challenge #1`
