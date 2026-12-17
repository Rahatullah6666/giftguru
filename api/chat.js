const PRODUCTS = [
  { id: 1, name: "Cricket Bat Grip Kit", price: 1200, tags: ["cricket", "sports", "men", "dad"] },
  { id: 2, name: "Wireless Earbuds", price: 3500, tags: ["music", "tech", "gadgets"] },
  { id: 3, name: "Leather Wallet", price: 1800, tags: ["dad", "men", "fashion", "daily"] },
  { id: 4, name: "Study Desk Lamp", price: 1500, tags: ["study", "student", "home"] },
  { id: 5, name: "Scented Candle Set", price: 900, tags: ["candles", "home", "mom", "women", "relax"] },
  { id: 6, name: "Fitness Water Bottle", price: 800, tags: ["gym", "fitness", "sports"] },
  { id: 7, name: "Atomic Habits (Book)", price: 1100, tags: ["books", "reading", "study"] },
  { id: 8, name: "Smart Watch Band", price: 2500, tags: ["tech", "fitness", "gym", "watch"] },
  { id: 9, name: "Chocolate Gift Hamper", price: 1400, tags: ["sweet", "mom", "women", "friends"] },
  { id: 10, name: "Everyday Backpack", price: 2800, tags: ["student", "travel", "office"] }
];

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
