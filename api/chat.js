
const PRODUCTS = require("../products.json");

const SYSTEM = `You are GiftGuru, a professional gift recommendation assistant for Pakistan.

RULES:
- Recommend up to 3 products only from the supplied catalog.
- Never invent product names or IDs.
- Strictly respect the user's maximum budget.
- Prioritize the recipient's interests and preferences.
- Consider the occasion and gift purpose.
- Understand English and Roman Urdu.
- Avoid unrelated or overly specialized gifts unless requested.
- Do not recommend products just to fill three slots.
- Return valid JSON only:
{"picks":[{"id":1,"reason":"A thoughtful gift choice."}]}`;

const RECIPIENTS = {
  wife: {
    words: ["wife", "wifey", "biwi", "begum"],
    tags: ["wife", "women", "romantic", "couple", "beauty", "fragrance"],
    avoid: ["father", "dad", "men"],
    categories: { Fashion: 3, Treats: 3, Home: 2, Tech: 1 }
  },
  husband: {
    words: ["husband", "hubby", "shohar", "miyan"],
    tags: ["husband", "men", "tech", "fashion", "gadgets"],
    avoid: ["mother", "women"],
    categories: { Tech: 3, Fashion: 3, Fitness: 2 }
  },
  father: {
    words: ["father", "dad", "daddy", "abu", "abbu", "papa", "walid"],
    tags: ["father", "dad", "men", "practical", "everyday"],
    avoid: ["mother", "women"],
    categories: { Tech: 3, Fashion: 3, Books: 3, Treats: 2 }
  },
  mother: {
    words: ["mother", "mom", "mommy", "ammi", "ami", "mama", "walida"],
    tags: ["mother", "women", "relax", "beauty", "home", "wellness"],
    avoid: ["father", "dad", "men"],
    categories: { Home: 5, Treats: 5, Fashion: 3, Books: 2, Tech: 1, Fitness: -5 }
  },
  friend: {
    words: ["friend", "bestie", "dost", "yaar"],
    tags: ["friend", "friends", "fun", "music", "fashion"],
    avoid: [],
    categories: { Tech: 2, Fashion: 2, Treats: 2, Home: 2 }
  },
  brother: {
    words: ["brother", "bro", "bhai"],
    tags: ["brother", "men", "sports", "tech", "gaming"],
    avoid: ["mother", "women"],
    categories: { Tech: 4, Fitness: 3, Fashion: 2 }
  },
  sister: {
    words: ["sister", "sis", "behen"],
    tags: ["sister", "women", "fashion", "beauty"],
    avoid: ["father", "dad", "men"],
    categories: { Fashion: 4, Home: 2, Treats: 2 }
  },
  student: {
    words: ["student", "students", "talib ilm"],
    tags: ["student", "study", "books", "stationery", "education"],
    avoid: [],
    categories: { Books: 5, Tech: 2, Home: 1 }
  }
};

const INTERESTS = {
  fashion: {
    words: ["fashion", "style", "clothes", "dressing"],
    tags: ["fashion", "style"],
    categories: ["Fashion"]
  },
  beauty: {
    words: ["beauty", "makeup", "cosmetics", "perfume", "fragrance"],
    tags: ["beauty", "fragrance", "perfume"],
    categories: ["Fashion"]
  },
  reading: {
    words: ["reading", "books", "book", "novels"],
    tags: ["reading", "books", "study", "education"],
    categories: ["Books"]
  },
  technology: {
    words: ["technology", "tech", "gadgets", "electronics", "mobile"],
    tags: ["tech", "gadgets", "electronics"],
    categories: ["Tech"]
  },
  fitness: {
    words: ["fitness", "gym", "exercise", "workout", "yoga", "health"],
    tags: ["fitness", "wellness", "sports", "yoga"],
    categories: ["Fitness"]
  },
  cricket: {
    words: ["cricket"],
    tags: ["cricket", "sports"],
    categories: ["Fitness"]
  },
  football: {
    words: ["football"],
    tags: ["football", "sports"],
    categories: ["Fitness"]
  },
  music: {
    words: ["music", "songs", "singing"],
    tags: ["music", "audio"],
    categories: ["Tech"]
  },
  homeDecor: {
    words: ["home decor", "decoration", "decor", "interior"],
    tags: ["home", "decor", "decoration"],
    categories: ["Home"]
  },
  food: {
    words: ["food", "chocolate", "sweets", "snacks", "dry fruits"],
    tags: ["food", "treats", "chocolate"],
    categories: ["Treats"]
  },
  gaming: {
    words: ["gaming", "games", "video games"],
    tags: ["gaming", "games"],
    categories: ["Tech"]
  }
};

function normalize(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function containsPhrase(text, phrase) {
  const normalizedText = ` ${normalize(text)} `;
  const normalizedPhrase = ` ${normalize(phrase)} `;

  return normalizedText.includes(normalizedPhrase);
}

function extractBudget(message) {
  const text = String(message).toLowerCase().replace(/,/g, "");

  const patterns = [
    /(?:under|below|less than|upto|up to|within|max(?:imum)?|budget(?:\s+of)?|tak|se kam|ke andar)\s*(?:rs\.?|pkr|rupees)?\s*(\d+(?:\.\d+)?)\s*(k)?/i,
    /(?:rs\.?|pkr|rupees)\s*(\d+(?:\.\d+)?)\s*(k)?\s*(?:tak|maximum|max|budget)?/i
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);

    if (match) {
      return Number(match[1]) * (match[2] ? 1000 : 1);
    }
  }

  return null;
}

function detectRecipient(message) {
  for (const [name, recipient] of Object.entries(RECIPIENTS)) {
    if (recipient.words.some(word => containsPhrase(message, word))) {
      return { name, ...recipient };
    }
  }

  return null;
}

function detectInterests(message) {
  const detected = [];

  for (const [name, interest] of Object.entries(INTERESTS)) {
    if (interest.words.some(word => containsPhrase(message, word))) {
      detected.push({ name, ...interest });
    }
  }

  return detected;
}

function scoreProduct(product, recipient, interests, message) {
  const productTags = (product.tags || []).map(normalize);

  const name = normalize(product.name);
  const description = normalize(product.description);
  const categoryName = product.cat || product.category || "";
  const category = normalize(categoryName);

  const searchable = [
    name,
    description,
    category,
    ...productTags
  ].join(" ");

  let score = 0;

  // Recipient matching
  if (recipient) {
    for (const tag of recipient.tags) {
      const normalizedTag = normalize(tag);

      if (productTags.includes(normalizedTag)) {
        score += normalizedTag === recipient.name ? 15 : 5;
      }
    }

    for (const tag of recipient.avoid) {
      if (productTags.includes(normalize(tag))) {
        score -= 12;
      }
    }

    const categoryScore = recipient.categories[categoryName];

    if (Number.isFinite(categoryScore)) {
      score += categoryScore;
    }
  }

  // User interest matching
  for (const interest of interests) {
    let matched = false;

    for (const word of interest.words) {
      if (containsPhrase(searchable, word)) {
        matched = true;
        break;
      }
    }

    if (!matched) {
      matched = interest.tags.some(tag =>
        productTags.includes(normalize(tag))
      );
    }

    if (!matched && interest.categories.includes(categoryName)) {
      matched = true;
    }

    if (matched) {
      score += 18;
    }
  }

  // Reduce specialized products when no related interest is mentioned.
  const specialized = [
    "yoga", "sports", "cricket", "football",
    "gaming", "workout", "fitness"
  ];

  const requestedSpecialized = interests.some(interest =>
    ["fitness", "cricket", "football", "gaming"].includes(interest.name)
  );

  if (!requestedSpecialized) {
    for (const word of specialized) {
      if (containsPhrase(searchable, word)) {
        score -= 7;
      }
    }
  }

  // Small preference for general-purpose gifts.
  if (
    name.includes("mug") ||
    name.includes("chocolate") ||
    name.includes("dry fruits") ||
    name.includes("candle")
  ) {
    score += 2;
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
    const interests = detectInterests(message);

    const eligibleProducts = PRODUCTS
      .filter(product => {
        const price = Number(product.price);

        return Number.isFinite(price) &&
          (budget === null || price <= budget);
      })
      .map(product => ({
        ...product,
        recommendationScore: scoreProduct(
          product,
          recipient,
          interests,
          message
        )
      }))
      .sort((a, b) =>
        b.recommendationScore - a.recommendationScore
      );

    if (!eligibleProducts.length) {
      return res.status(200).json({
        picks: [],
        message: "No products are available within this budget."
      });
    }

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
                "\nDetected recipient: " +
                (recipient ? recipient.name : "Not specified") +
                "\nDetected interests: " +
                (interests.length
                  ? interests.map(item => item.name).join(", ")
                  : "Not specified") +
                "\nMaximum budget: " +
                (budget === null ? "Not specified" : "Rs. " + budget) +
                "\nPrioritize products matching both recipient and interests." +
                "\nDo not select products merely because they are in the same broad category." +
                "\nCatalog ordered by relevance:\n" +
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

    const aiPicks = Array.isArray(parsed.picks)
      ? parsed.picks
      : [];

    const aiReasons = new Map();

    for (const item of aiPicks) {
      const id = Number(item.id);

      if (eligibleMap.has(id) && !aiReasons.has(id)) {
        aiReasons.set(
          id,
          String(item.reason || "A thoughtful gift choice.")
            .trim()
            .slice(0, 160)
        );
      }
    }

    // Combine AI selections with interest-based catalog ranking.
    const candidates = eligibleProducts.map(product => {
      const id = Number(product.id);
      const aiSelected = aiReasons.has(id);

      return {
        id,
        score:
          product.recommendationScore +
          (aiSelected ? 2 : 0),
        reason: aiReasons.get(id) ||
          "A suitable gift option based on your requirements."
      };
    });

    candidates.sort((a, b) => b.score - a.score);

    const picks = candidates.slice(0, 3).map(item => ({
      id: item.id,
      reason: item.reason
    }));

    return res.status(200).json({ picks });

  } catch (error) {
    console.error("GiftGuru chat error:", error);

    return res.status(500).json({
      error: "Something went wrong. Please try again."
    });
  }
};
