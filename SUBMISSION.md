# InvoicePay — submission pack

Hackathon: Aevum Builder Challenge #1 (DoraHacks)
https://dorahacks.io/hackathon/qday/detail
Deadline: **11 Des 2026 15:00 WIB** (08:00 UTC). Pool US$1,500 USDT
(1st $800 / 2nd $500 / 3rd $200). Demo Day 15 Des 13:00 WIB — top 5 present
live on a video call (pre-recorded video cannot replace attendance).

## Status

- Contract + interface + 12/12 local EVM tests: **done** (this repo).
- Repo publik: https://github.com/rapumatra-code/invoicepay (12 file,
  commit `66f9474e609872443bf0ecf4930f19f133840013`, push 8 Des 2026).
- Wallet testnet: `0x80cf744C84A8AE2955d4cC3E799Bb8C8dEE039eE`
  (key lokal chmod 600, tidak pernah ke chat/repo).
- Discord Rama `putra09432` sejak Okt 2018 — faucet eligible.
- Belum: klaim faucet Discord → deploy ke Aevum Testnet + transaksi demo
  on-chain + submit BUIDL di DoraHacks.

## Langkah Rama

1. Buat repo GitHub publik `invoicepay` (kosong) + perluas token GitHub;
   Muse push.
2. Faucet GRATIS via Discord resmi (terverifikasi 8 Des 2026 dari
   aevum-starter-kit.vercel.app/docs + qday.io/builder-challenge):
   join https://discord.gg/bYPhjmrSfK, di #verify react ✅ untuk role
   Verified, lalu ketik `/faucet` + alamat wallet testnet. Dapat
   1 tQDAY + 5 tUSD8, sekali per akun Discord & per alamat, TANPA cek
   saldo mainnet. Syarat: akun Discord tidak brand-new.
   JANGAN pakai web faucet https://faucet.qday.info — itu mensyaratkan
   recipient pegang ~0.0001 ETH / 1 USDT / 1 USDC di Ethereum mainnet
   (anti-abuse), melanggar zero-cost untuk wallet kosong Rama
   (0x93145c2f...db66e98f0 = 0 ETH terverifikasi Etherscan 8 Des).
3. Deploy: setelah faucet masuk, Muse deploy dari testnet-only wallet
   lokal (key dibuat Muse, chmod 600, tidak pernah ke chat) via
   scripts/deploy.js ke chain 44005, lalu transaksi demo on-chain
   (create invoice → fund escrow tUSD8 → release) dan catat tx hash +
   explorer https://explorer-test.qday.info.
4. Submit BUIDL di DoraHacks sebelum 11 Des 15:00 WIB dengan deskripsi di
   bawah + alamat kontrak + link explorer transaksi demo.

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
- Sisa saldo demo: 5 tUSD8, ~0,998 tQDAY. Video demo tidak disyaratkan
  (top 5 presentasi live Demo Day 15 Des 13:00 WIB).

## BUIDL paste-ready

- Title: `InvoicePay — stablecoin invoice escrow with agent session keys`
- Short: `Merchant invoices, payer-funded tUSD8 escrow, release on delivery, dispute-freeze with refund-only exit, and capped/expiring agent session keys — live on QDay Aevum Testnet.`
- GitHub: https://github.com/rapumatra-code/invoicepay
- Contract: https://explorer-test.qday.info/address/0x1E2667e6a89FA2cE94f2b074DaA8Fa4A96e851D3
- Description: pakai teks Description di atas, tambahkan paragraf:
  `Live on Aevum Testnet (chain 44005): InvoiceEscrow at 0x1E2667e6a89FA2cE94f2b074DaA8Fa4A96e851D3. Demo invoice #1 ran the full lifecycle on-chain — create, approve, escrow funding (1 tUSD8 held by the contract), release — with every transaction visible on the explorer (links in the repo SUBMISSION.md).`
