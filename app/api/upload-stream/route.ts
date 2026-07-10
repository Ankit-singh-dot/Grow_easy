import { NextRequest } from "next/server";
import Groq from "groq-sdk";
import Papa from "papaparse";

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

export const runtime = "nodejs";
// Prevent Next.js from aggressively buffering the response
export const dynamic = "force-dynamic";

const BATCH_SIZE = 5;

const systemPrompt = `You are a strict data extraction AI. You will receive a JSON array representing rows from a CSV.
Your task is to map these records into a specific CRM format.

Rules:
1. ONLY output these exact fields per record: _row_id (must exactly match the input), created_at, name, email, country_code, mobile_without_country_code, company, city, state, country, lead_owner, crm_status, crm_note, data_source, possession_time, description.
2. crm_status MUST be exactly one of: GOOD_LEAD_FOLLOW_UP, DID_NOT_CONNECT, BAD_LEAD, SALE_DONE. Pick the closest match, otherwise default to GOOD_LEAD_FOLLOW_UP if unsure.
3. data_source MUST be exactly one of: leads_on_demand, meridian_tower, eden_park, varah_swamy, sarjapur_plots. If no match, leave it blank ("").
4. created_at MUST be a valid JS parsable date string (e.g. YYYY-MM-DD HH:mm:ss). If none provided, leave blank or use current time.
5. If you find Remarks, extra emails, or extra phone numbers, append them into crm_note.
6. Return a single JSON object with the key "records" containing the array of mapped CRM objects. Do not include markdown formatting or explanations.`;

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return new Response("No file provided", { status: 400 });
    }

    const text = await file.text();
    const { data: rows } = Papa.parse(text, { header: true, skipEmptyLines: true });

    if (!rows || rows.length === 0) {
      return new Response("CSV is empty", { status: 400 });
    }

    // Prepare stream
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        const sendEvent = (event: string, data: any) => {
          controller.enqueue(encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`));
        };

        try {
          const totalRows = rows.length;
          let processedRows = 0;
          let allSuccessful: any[] = [];
          let allSkipped: any[] = [];
          let validRowsForAI: any[] = [];

          // Pre-filter records deterministically and assign _row_id
          rows.forEach((row: any, idx: number) => {
            row._row_id = idx;
            const values = Object.values(row).map(String).map(v => v.trim());
            const hasEmail = values.some(v => v.includes('@') && v.includes('.'));
            const hasPhone = values.some(v => (v.match(/\\d/g) || []).length >= 7);

            if (hasEmail || hasPhone) {
              validRowsForAI.push(row);
            } else {
              allSkipped.push(row);
            }
          });

          sendEvent("progress", { processed: 0, total: totalRows });

          for (let i = 0; i < validRowsForAI.length; i += BATCH_SIZE) {
            const batch = validRowsForAI.slice(i, i + BATCH_SIZE);
            const batchJson = JSON.stringify(batch);

            // Call Groq
            const completion = await groq.chat.completions.create({
              messages: [
                { role: "system", content: systemPrompt },
                { role: "user", content: batchJson }
              ],
              model: "llama-3.1-8b-instant",
              temperature: 0.1,
              response_format: { type: "json_object" },
            });

            const responseContent = completion.choices[0]?.message?.content;
            if (responseContent) {
              try {
                const parsed = JSON.parse(responseContent);
                if (parsed.records && Array.isArray(parsed.records)) {
                  allSuccessful.push(...parsed.records);
                  
                  // Find records that were dropped by the LLM in this batch
                  const returnedIds = new Set(parsed.records.map((r: any) => r._row_id));
                  const droppedByLLM = batch.filter((r: any) => !returnedIds.has(r._row_id));
                  allSkipped.push(...droppedByLLM);
                } else {
                  // If it completely failed to return a records array, consider the whole batch skipped
                  allSkipped.push(...batch);
                }
              } catch (e) {
                console.error("Failed to parse Groq response:", responseContent);
                allSkipped.push(...batch);
              }
            }

            processedRows += batch.length;
            // Add skipped count incrementally or just show based on total minus remaining
            sendEvent("progress", { processed: processedRows + allSkipped.length, total: totalRows });
          }

          sendEvent("complete", { results: allSuccessful, skippedRecords: allSkipped, totalOriginal: totalRows });
          controller.close();
        } catch (error: any) {
          console.error("Stream processing error:", error);
          sendEvent("error", { message: error.message || "Failed to process AI batches" });
          controller.close();
        }
      }
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        "Connection": "keep-alive",
      },
    });

  } catch (error: any) {
    console.error("Upload error:", error);
    return new Response(JSON.stringify({ error: error.message }), { status: 500, headers: { "Content-Type": "application/json" } });
  }
}
