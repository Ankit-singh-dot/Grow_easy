# GrowEasy AI-Powered CSV Importer

If you've ever dealt with importing leads from fifty different sources—Facebook Ads, Google Sheets, manual exports, real estate CRMs—you know the pain. Columns are never named consistently. "Client Name" in one sheet is "Full Name" in another. "Phone" vs "Mobile". Sometimes they cram an email and a phone number in the same "Contact Info" column.

This project solves that. It's a full-stack Next.js application that lets users upload absolutely any CSV file and uses an LLM to automatically infer, map, and standardize those messy rows into the GrowEasy CRM format.

## How It Works (The TL;DR)
1. **Drop a CSV**: The user drops a CSV into the UI.
2. **Preview**: We parse it on the client side just to show what they uploaded.
3. **Process**: We stream it to the backend. The backend filters out the junk, batches the valid rows, and asks Groq's LLM to map the data to our strict CRM schema.
4. **Results**: We show exactly what got imported and what got skipped (with the raw JSON of the skipped rows so you can see exactly *why* they were skipped).

---

## In-Depth Architecture

I didn't want to just blindly throw a giant 10,000-row CSV at an LLM and hope it doesn't timeout or hallucinate. That's expensive, slow, and unreliable. Here is how the system is actually built to be production-ready.

### 1. The Pre-Filter Pipeline (Token Saver)
LLMs are powerful, but you shouldn't use them for things a simple Regex can solve. The prompt requires us to skip records that lack both an email and a phone number. 

Instead of asking the LLM to figure this out, our API route parses the CSV and runs a deterministic JavaScript filter over the values. If a row doesn't have an `@` symbol or at least a 7-digit string, it immediately drops it into the `skippedRecords` bucket. This saves massive amounts of API tokens and prevents rate-limit exhaustion on junk rows.

### 2. The AI Extraction Engine
Once we have the valid rows, we send them to the AI. We're using **Groq** with the `llama-3.1-8b-instant` model. Why? Because 70B models have strict free-tier rate limits (around 100k tokens per day), which you burn through instantly on CSVs. The 8B model is insanely fast on Groq's hardware, has much higher limits, and handles structured JSON formatting perfectly.

**Batching & Tracking IDs:**
LLMs are notorious for dropping items when mapping large JSON arrays. If you send 50 rows, it might return 43 and forget the rest. 
To fix this:
- We batch the requests (5 rows per prompt).
- We inject a hidden `_row_id` into every row before sending it. 
- When the LLM responds, we do a diff. If the LLM "hallucinated" or dropped a row, we catch the missing `_row_id` and safely push that row into the `skippedRecords` array. Zero data loss.

### 3. Server-Sent Events (SSE) Streaming
Because hitting the Groq API for hundreds of rows takes time, standard HTTP requests would timeout. The `upload-stream` API route utilizes `ReadableStream` to keep a persistent connection open with the client.

As each batch finishes processing, the backend fires off a `progress` event with the current count. The frontend picks this up and smoothly animates a progress bar, giving the user real-time feedback without websockets.

### 4. The Frontend (Next.js + Shadcn)
The frontend is built on Next.js App Router and Tailwind CSS.
- **State Machine**: The import process is a linear state machine (`UPLOAD` -> `PREVIEW` -> `PROCESSING` -> `RESULTS`) which keeps the components clean and decoupled.
- **UI Components**: Built with `shadcn/ui`. I intentionally stripped out the glowing "AI" aesthetic (no sparkles or purple gradients) in favor of a clean, professional, enterprise-grade B2B look.
- **Dark Mode**: Fully supported via Next Themes.

---

## Tech Stack
- **Framework**: Next.js (App Router)
- **Styling**: Tailwind CSS, `shadcn/ui`
- **Icons**: Lucide React
- **CSV Parsing**: PapaParse
- **AI/LLM**: Groq SDK (`llama-3.1-8b-instant`)

## Running It Locally

1. Clone the repo.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Set up your environment variables. Create a `.env.local` file in the root:
   ```env
   GROQ_API_KEY=your_groq_api_key_here
   ```
4. Run the dev server:
   ```bash
   npm run dev
   ```
5. Open `http://localhost:3000` and drag in a CSV!
