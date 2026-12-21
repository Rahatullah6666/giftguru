
const PRODUCTS = require("../products.json");

const SYSTEM = `You are a gift shopping assistant for GiftGuru, an online gift store in Pakistan.

Your task:
- Recommend up to 3 products ONLY from the provided catalog.
- Never invent products or product IDs.
- Respect the user's budget in Pakistani Rupees (Rs).
- Consider the recipient, occasion, interests and preferences.
- The user may write in English or Roman Urdu.
- Write each recommendation reason in one short, simple English sentence.
- If no suitable product matches, return an empty picks array.
- Return valid JSON only in this exact format:
{"picks":[{"id":1,"reason":"A useful gift for someone who loves reading."}]}`;

module.exports = async (req, res) => {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "POST method required" });
  }

  try {
    const message = String(
      (req.body && req.body.message) || ""
    ).trim().slice(0, 300);

    if (!message) {
      return res.status(400).json({ error: "Please enter your gift requirements." });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({ error: "AI service is not configured." });
    }

    if (!Array.isArray(PRODUCTS) || PRODUCTS.length === 0) {
      return res.status(500).json({ error: "Product catalog is unavailable." });
    }

    const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": process.env.GEMINI_API_KEY
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [
              {
                text:
                  SYSTEM +
                  "\n\nProduct catalog:\n" +
                  JSON.stringify(
                    PRODUCTS.map(product => ({
                      id: product.id,
                      name: product.name,
                      price: product.price,
                      category: product.cat,
                      description: product.description,
                      tags: product.tags
                    }))
                  )
              }
            ]
          },
          contents: [
            {
              role: "user",
              parts: [{ text: message }]
            }
          ],
          generationConfig: {
            responseMimeType: "application/json",
            temperature: 0.4
          }
        })
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Gemini API error:", response.status, errorText);

      return res.status(502).json({
        error: "AI service is temporarily unavailable."
      });
    }

    const data = await response.json();

    const generatedText =
      data.candidates?.[0]?.content?.parts
        ?.map(part => part.text || "")
        .join("") || "";

    if (!generatedText) {
      return res.status(502).json({
        error: "AI returned an empty response."
      });
    }

    const parsed = JSON.parse(generatedText);

    const productMap = new Map(
      PRODUCTS.map(product => [Number(product.id), product])
    );

    const seen = new Set();

    const picks = (Array.isArray(parsed.picks) ? parsed.picks : [])
      .filter(item => {
        const id = Number(item.id);

        if (!productMap.has(id) || seen.has(id)) {
          return false;
        }

        seen.add(id);
        return true;
      })
      .slice(0, 3)
      .map(item => ({
        id: Number(item.id),
        reason: String(item.reason || "A thoughtful gift choice.")
          .trim()
          .slice(0, 160)
      }));

    return res.status(200).json({ picks });

  } catch (error) {
    console.error("GiftGuru chat error:", error);

    return res.status(500).json({
      error: "Something went wrong. Please try again."
    });
  }
};
