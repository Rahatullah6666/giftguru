
const PRODUCTS = require("../products.json");

const SYSTEM = `You are GiftGuru, a professional gift recommendation assistant for an online gift store in Pakistan.

YOUR RULES:
1. Recommend up to 3 products ONLY from the provided catalog.
2. Never invent product names or IDs.
3. Strictly respect the user's maximum budget in Pakistani Rupees.
4. Never recommend a product above the user's stated budget.
5. Understand English and Roman Urdu.
6. Consider the recipient:
   - Wife: thoughtful, elegant, personal gifts.
   - Husband: practical, stylish, useful gifts.
   - Father: useful, practical and everyday gifts.
   - Mother: thoughtful, elegant and relaxing gifts.
   - Friend: fun, useful and interesting gifts.
   - Student: books, study and useful products.
7. Consider the occasion and interests.
8. Rank the most relevant products first.
9. Do not recommend unrelated products just to fill 3 slots.
10. If no suitable products match, return an empty picks array.
11. Each reason must be one short English sentence.
12. Return valid JSON only:
{"picks":[{"id":1,"reason":"A useful gift for someone who loves reading."}]}`;

function extractBudget(message) {
  const text = String(message).toLowerCase().replace(/,/g, "");

  const patterns = [
    /(?:under|below|less than|upto|up to|within|max(?:imum)?|budget(?:\s+of)?|tak|se kam|ke andar)\s*(?:rs\.?|pkr|rupees)?\s*(\d+(?:\.\d+)?)\s*(k)?/i,
    /(?:rs\.?|pkr|rupees)\s*(\d+(?:\.\d+)?)\s*(k)?\s*(?:tak|maximum|max|budget)?/i
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);

    if (match) {
      const amount = Number(match[1]);
      return amount * (match[2] ? 1000 : 1);
    }
  }

  return null;
}

module.exports = async (req, res) => {
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "POST method required"
    });
  }

  try {
    const message = String(
      (req.body && req.body.message) || ""
    ).trim().slice(0, 300);

    if (!message) {
      return res.status(400).json({
        error: "Please describe your gift requirements."
      });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({
        error: "AI service is not configured."
      });
    }

    if (!Array.isArray(PRODUCTS) || !PRODUCTS.length) {
      return res.status(500).json({
        error: "Product catalog is unavailable."
      });
    }

    const budget = extractBudget(message);

    const catalog = PRODUCTS.map(product => ({
      id: product.id,
      name: product.name,
      price: Number(product.price),
      category: product.cat || product.category || "",
      description: product.description || "",
      tags: Array.isArray(product.tags) ? product.tags : []
    }));

    const eligibleProducts = budget === null
      ? catalog
      : catalog.filter(product =>
          Number.isFinite(product.price) &&
          product.price <= budget
        );

    if (!eligibleProducts.length) {
      return res.status(200).json({
        picks: [],
        message: "No products are available within this budget."
      });
    }

    const model =
      process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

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
            parts: [{
              text:
                SYSTEM +
                "\n\nAvailable product catalog:\n" +
                JSON.stringify(eligibleProducts) +
                "\n\nUser's maximum budget: " +
                (budget === null ? "Not specified" : "Rs. " + budget)
            }]
          },
          contents: [{
            role: "user",
            parts: [{ text: message }]
          }],
          generationConfig: {
            responseMimeType: "application/json",
            temperature: 0.2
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
      throw new Error("Gemini returned an empty response.");
    }

    const parsed = JSON.parse(generatedText);

    const eligibleMap = new Map(
      eligibleProducts.map(product => [
        Number(product.id),
        product
      ])
    );

    const seen = new Set();

    const picks = (Array.isArray(parsed.picks) ? parsed.picks : [])
      .filter(item => {
        const id = Number(item.id);
        const product = eligibleMap.get(id);

        if (!product || seen.has(id)) {
          return false;
        }

        if (budget !== null && product.price > budget) {
          return false;
        }

        seen.add(id);
        return true;
      })
      .slice(0, 3)
      .map(item => ({
        id: Number(item.id),
        reason: String(
          item.reason || "A thoughtful gift choice."
        ).trim().slice(0, 160)
      }));

    return res.status(200).json({ picks });

  } catch (error) {
    console.error("GiftGuru chat error:", error);

    return res.status(500).json({
      error: "Something went wrong. Please try again."
    });
  }
};
