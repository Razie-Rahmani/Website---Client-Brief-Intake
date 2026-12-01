# README

## What it is

A single-page website brief form for clients. Persian/English, RTL/LTR, live price estimate, and one-button delivery of the finished brief to my Telegram.

## What it does

- Asks the client ~10 sections of questions (brand, type of site, features, timeline, etc.).
- Shows a live price estimate as they answer, with a full breakdown table.
- Shows the contract, the terms to tick, and a checklist of what the client must provide.
- When everything is ticked, unlocks a summary and lets the client **send it to my Telegram** in one click — no copy-paste, no lost messages.
- Also has a Copy button and a "open Telegram" fallback.

## Why it's just plain HTML

I needed a simple form my clients could fill in instead of me typing the same questions over and over. I could have used a generic form builder, but I asked Claude and DeepSeek to make it for me so it feels more **personal** and stays **as simple as possible**.

- No build step, no framework, no `package.json` on the frontend.
- One HTML file + one serverless function. That's it.
- It's not mission-critical, so I didn't build a deep modular architecture — just enough to work, be readable, and be easy to tweak.

If it ever needs to grow, the pieces are already split cleanly: `index.html` (UI + state + `summary()`) and `api/submit.js` (Telegram delivery).
