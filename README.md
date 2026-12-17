# GiftGuru: AI Personal Shopper

A demo e-commerce store where you describe who the gift is for, and an AI assistant picks products from the catalog with a short reason for each.

**Live demo:** https://giftguru-eta.vercel.app

Example: *"Meri behen ke liye 1500 tak ka gift, kitabein aur candles pasand hain"* (English and Roman Urdu both work).

## Features

- AI shopper that understands natural language and budgets
- 20 products with search and category filters
- Cart with quantities, saved in the browser, demo checkout
- Mobile-first responsive design
- Automatic fallback to a local keyword matcher if the AI is unavailable

## Tech stack

- Frontend: HTML, CSS, vanilla JavaScript
- Backend: Vercel serverless function (Node.js) at `/api/chat`
- AI: Google Gemini API
- Hosting: Vercel, deployed from GitHub on every commit

## How it works

1. The browser sends the user's message to `/api/chat`.
2. The serverless function adds the product catalog (`products.json`, shared with the frontend) to a system prompt and calls the Gemini API, asking for JSON output.
3. The function checks that every returned product ID exists in the catalog, then sends the picks back.
4. The page shows each pick with the AI's reason. If the call fails, a local matcher takes over.

The API key lives in Vercel environment variables and is never exposed to the browser.

## What I learned

- Building and deploying a full-stack app entirely from a phone
- Calling an LLM from a backend, structured JSON output, validating model output
- Keeping secrets out of client code

## Roadmap

- Real product photos
- Rate limiting on the AI endpoint
- Rebuild in React/Next.js
