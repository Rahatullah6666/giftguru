
const PRODUCTS = require("../products.json");

const SYSTEM = `You are GiftGuru, a professional gift recommendation assistant for Pakistan.

RULES:
- Recommend up to 3 products only from the supplied catalog.
- Never invent product names or IDs.
- Strictly respect the user's maximum budget.
- Prioritize the recipient's interests and preferences.
- Consider the occasion and gift purpose.
- Understand English and Roman Urdu.
- Do not fill recommendations with unrelated products.
- Write each reason in one short, simple English sentence.
- Return valid JSON only in this format:
{"picks":[{"id":1,"reason":"A thoughtful gift for someone who loves reading."}]}`;

const RECIPIENTS = {
  wife: {
    words: ["wife", "wifey", "biwi", "begum"],
    tags: ["wife", "women", "romantic", "couple", "beauty", "fragrance"],
    avoid: ["father", "dad", "men"]
  },
  husband: {
    words: ["husband", "hubby", "shohar", "miyan"],
    tags: ["husband", "men", "tech", "fashion", "gadgets"],
    avoid: ["mother", "women"]
  },
  father: {
    words: ["father", "dad", "daddy", "abu", "abbu", "papa", "walid"],
    tags: ["father", "dad", "men", "practical", "everyday"],
    avoid: ["mother", "women"]
  },
  mother: {
    words: ["mother", "mom", "mommy", "ammi", "ami", "mama", "walida"],
    tags: ["mother", "women", "relax", "beauty", "home", "wellness"],
    avoid: ["father", "dad", "men"]
  },
  friend: {
    words: ["friend", "bestie", "dost", "yaar"],
    tags: ["friend", "friends", "fun", "music", "fashion"],
    avoid: []
  },
  brother: {
    words: ["brother", "bro", "bhai"],
    tags: ["brother", "men", "sports", "tech", "gaming"],
    avoid: ["mother", "women"]
  },
  sister: {
    words: ["sister", "sis", "behen"],
    tags: ["sister", "women", "fashion", "beauty"],
    avoid: ["father", "dad", "men"]
  },
  student: {
    words: ["student", "students", "talib ilm"],
    tags: ["student", "study", "books", "stationery", "education"],
    avoid: []
  }
};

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

function detectRecipient(message) {
  const text = String(message).toLowerCase();

  for (const [name, recipient] of Object.entries(RECIPIENTS)) {
    if (recipient.words.some(word =>
      new RegExp(`\\b${word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i").test(text)
    )) {
      return { name, ...recipient };
    }
  }

  return null;
}

function scoreProduct(product, recipient) {
  if (!recipient) return 0;

  const tags = [
    product.name,
    product.category,
    product.description,
    ...(product.tags || [])
  ].join(" ").toLowerCase();

  let score = 0;

  for (const tag of recipient.tags) {
    if (tags.includes(tag.toLowerCase())) {
      score += tag === recipient.name ? 12 : 5;
    }
  }

  for (const tag of recipient.avoid) {
    if ((product.tags || []).some(item =>
      String(item).toLowerCase() === tag
    )) {
      score -= 8;
    }
  }

  return score;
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
    const recipient = detectRecipient(message);

    let eligibleProducts = PRODUCTS
      .filter(product => {
        const price = Number(product.price);

        return Number.isFinite(price) &&
          (budget === null || price <= budget);
      })
      .map(product => ({
        ...product,
        recommendationScore: scoreProduct(product, recipient)
      }));

    if (!eligibleProducts.length) {
      return res.status(200).json({
        picks: [],
        message: "No products are available within this budget."
      });
    }

    eligibleProducts.sort((a, b) =>
      b.recommendationScore - a.recommendationScore
    );

    const catalog = eligibleProducts.map(product => ({
      id: product.id,
      name: product.name,
      price: product.price,
      category: product.cat || product.category || "",
      description: product.description || "",
      tags: product.tags || []
    }));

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
                "\n\nDetected recipient: " +
                (recipient ? recipient.name : "Not specified") +
                "\nMaximum budget: " +
                (budget === null ? "Not specified" : "Rs. " + budget) +
                "\n\nProducts are ordered by recipient relevance. Prefer products near the top of this catalog.\n\nCatalog:\n" +
                JSON.stringify(catalog)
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

        if (!product || seen.has(id)) return false;

        if (budget !== null && Number(product.price) > budget) {
          return false;
        }

        seen.add(id);
        return true;
      })
      .map(item => ({
        id: Number(item.id),
        reason: String(
          item.reason || "A thoughtful gift choice."
        ).trim().slice(0, 160),
        score: eligibleMap.get(Number(item.id)).recommendationScore
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .map(({ id, reason }) => ({ id, reason }));

    return res.status(200).json({ picks });

  } catch (error) {
    console.error("GiftGuru chat error:", error);

    return res.status(500).json({
      error: "Something went wrong. Please try again."
    });
  }
};
