const PRODUCTS = require("../products.json").map(({ id, name, price, cat, tags }) => ({ id, name, price, cat, tags }));

const SYSTEM = `You are a gift shopping assistant for an online store.
Pick up to 3 products ONLY from the catalog below that best fit the request.
Respect any budget the user gives (prices are in Rs).
The user may write English or Roman Urdu. Write each reason as one short, simple English sentence.
Reply with JSON only, in this shape: {"picks":[{"id":1,"reason":"..."}]}`;

module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });

  const message = String((req.body && req.body.message) || "").slice(0, 300);
  if (!message) return res.status(400).json({ error: "Empty message" });

  const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

  try {
    const r = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": process.env.GEMINI_API_KEY
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: SYSTEM + "\nCatalog: " + JSON.stringify(PRODUCTS) }]
          },
          contents: [{ role: "user", parts: [{ text: message }] }],
          generationConfig: { responseMimeType: "application/json" }
        })
      }
    );

    if (!r.ok) return res.status(502).json({ error: "Gemini error " + r.status });

    const data = await r.json();
    const parts = (data.candidates && data.candidates[0] && data.candidates[0].content.parts) || [];
    const parsed = JSON.parse(parts.map(p => p.text || "").join("") || "{}");

    const valid = new Set(PRODUCTS.map(p => p.id));
    const picks = (parsed.picks || [])
      .filter(x => valid.has(x.id))
      .slice(0, 3)
      .map(x => ({ id: x.id, reason: String(x.reason || "").slice(0, 160) }));

    return res.status(200).json({ picks });
  } catch (e) {
    return res.status(500).json({ error: "Server error" });
  }
};
