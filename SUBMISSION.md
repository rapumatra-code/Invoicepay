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
