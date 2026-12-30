
const PRODUCTS = require("../products.json");

const SYSTEM = `You are GiftGuru, a professional gift recommendation assistant for Pakistan.

Generate short, natural reasons for the supplied selected products.
Use only the supplied product IDs and names.
Never change, add or remove products.
Respect the recipient, interests and budget.
Understand English and Roman Urdu.
Return valid JSON only:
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
  tags: ["fitness", "wellness", "yoga"],
  categories: ["Fitness"]
},
  cricket: {
    words: ["cricket"],
    tags: ["cricket"],
    categories: []
  },
  football: {
    words: ["football"],
    tags: ["football"],
    categories: []
  },
  music: {
    words: ["music", "songs", "singing"],
    tags: ["music", "audio"],
    categories: ["Tech"]
  },
  homeDecor: {
    words: ["home decor", "decoration", "decor", "interior"],
    tags: ["decor", "decoration"],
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
    /(?:rs\.?|pkr|rupees)\s*(\d+(?:\.\d+)?)\s*(k)?\s*(?:tak|maximum|max|budget)?/i,
    /(\d+(?:\.\d+)?)\s*(k)?\s*(?:rs\.?|pkr|rupees)?\s*(?:tak|se kam|ke andar|budget)/i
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

function matchesInterest(product, interest) {
  const name = normalize(product.name);
  const description = normalize(product.description);
  const tags = (product.tags || []).map(normalize);
  const searchable = `${name} ${description}`;

  // Exact interest words must match the actual product.
  const wordMatch = interest.words.some(word =>
    containsPhrase(searchable, word) ||
    tags.includes(normalize(word))
  );

  if (wordMatch) return true;

  // Specific interest tags only. Broad tags such as "sports"
  // are intentionally not used for cricket or football matching.
  const tagMatch = interest.tags.some(tag =>
    tags.includes(normalize(tag))
  );

  if (tagMatch) return true;

  // Category matching is allowed only for broad interests
  // where the category itself is a meaningful match.
  const category = product.cat || product.category || "";

  return interest.categories.includes(category);
}

function scoreProduct(product, recipient, interests) {
  const tags = (product.tags || []).map(normalize);
  const category = product.cat || product.category || "";

  let score = 0;

  if (recipient) {
    for (const tag of recipient.tags) {
      if (tags.includes(normalize(tag))) {
        score += normalize(tag) === recipient.name ? 15 : 5;
      }
    }

    for (const tag of recipient.avoid) {
      if (tags.includes(normalize(tag))) score -= 12;
    }

    const categoryScore = recipient.categories[category];

    if (Number.isFinite(categoryScore)) {
      score += categoryScore;
    }
  }

  for (const interest of interests) {
    if (matchesInterest(product, interest)) {
      score += 30;
    }
  }

  return score;
}

function fallbackReason(product, recipient, interests) {
  if (interests.length) {
    return `${product.name} matches the requested interest and is within your budget.`;
  }

  if (recipient) {
    return `A thoughtful gift option for your ${recipient.name}.`;
  }

  return "A suitable gift option based on your requirements.";
}

// Current prices and stock from Supabase. Falls back to products.json
async function loadProducts() {
  const url = (process.env.SUPABASE_URL || "").replace(/\/(rest\/v1\/?)?$/, "");
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return PRODUCTS;

  try {
    const response = await fetch(
      url + "/rest/v1/products?select=id,name,price,stock,description&is_active=eq.true",
      { headers: { apikey: key } }
    );
    if (!response.ok) return PRODUCTS;

    const known = new Map(PRODUCTS.map(p => [normalize(p.name), p]));

    return (await response.json())
      .filter(row => row.stock > 0)
      .map(row => {
        const old = known.get(normalize(row.name)) || {};
        return {
          ...old,
          // Same id rule as db.js, so the website can find the product
          id: old.id ?? 1000 + parseInt(row.id.replace(/-/g, "").slice(0, 8), 16),
          name: row.name,
          price: Number(row.price),
          description: row.description || old.description
        };
      });
  } catch (error) {
    console.error("GiftGuru catalog error:", error);
    return PRODUCTS;
  }
}

// Simple limit: 8 requests a minute from one address (per server instance)
const hits = new Map();
function tooMany(req) {
  const ip = String(req.headers?.["x-forwarded-for"] || "unknown").split(",")[0];
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter(time => now - time < 60000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 8;
}

module.exports = async (req, res) => {
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "POST method required"
    });
  }

  if (tooMany(req)) {
    return res.status(429).json({ error: "Too many requests. Wait a minute." });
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

    const catalog = await loadProducts();

    if (!Array.isArray(catalog) || !catalog.length) {
      return res.status(500).json({
        error: "Product catalog is unavailable."
      });
    }

    const budget = extractBudget(message);
    const recipient = detectRecipient(message);
    const interests = detectInterests(message);

    let eligibleProducts = catalog.filter(product => {
      const price = Number(product.price);

      return Number.isFinite(price) &&
        (budget === null || price <= budget);
    });

    // If the user mentions interests, keep only products
    // that genuinely match at least one detected interest.
    if (interests.length) {
      eligibleProducts = eligibleProducts.filter(product =>
        interests.some(interest => matchesInterest(product, interest))
      );
    }

    eligibleProducts = eligibleProducts
      .map(product => ({
        ...product,
        recommendationScore: scoreProduct(
          product,
          recipient,
          interests
        )
      }))
      .sort((a, b) =>
        b.recommendationScore - a.recommendationScore
      );

    if (!eligibleProducts.length) {
      return res.status(200).json({
        picks: [],
        message: "No relevant products are available within this budget."
      });
    }

    // Select products deterministically from the catalog.
    const selectedProducts = eligibleProducts.slice(0, 3);

    const fallbackPicks = selectedProducts.map(product => ({
      id: product.id,
      reason: fallbackReason(product, recipient, interests)
    }));

    // Gemini is optional: it improves the wording of reasons,
    // but it cannot change the selected products.
    if (!process.env.GEMINI_API_KEY) {
      return res.status(200).json({
        picks: fallbackPicks
      });
    }

    try {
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
              parts: [{ text: SYSTEM }]
            },
            contents: [{
              role: "user",
              parts: [{
                text:
                  "User request: " + message +
                  "\nRecipient: " + (recipient?.name || "Not specified") +
                  "\nInterests: " +
                  (interests.map(item => item.name).join(", ") || "Not specified") +
                  "\nSelected products:\n" +
                  JSON.stringify(selectedProducts.map(product => ({
                    id: product.id,
                    name: product.name,
                    price: product.price,
                    description: product.description
                  })))
              }]
            }],
            generationConfig: {
              responseMimeType: "application/json",
              temperature: 0.2
            }
          })
        }
      );

      if (!response.ok) {
        throw new Error(`Gemini API error: ${response.status}`);
      }

      const data = await response.json();

      const generatedText =
        data.candidates?.[0]?.content?.parts
          ?.map(part => part.text || "")
          .join("") || "";

      const parsed = JSON.parse(generatedText);

      const selectedIds = new Set(
        selectedProducts.map(product => Number(product.id))
      );

      const reasons = new Map();

      if (Array.isArray(parsed.picks)) {
        for (const item of parsed.picks) {
          const id = Number(item.id);

          if (
            selectedIds.has(id) &&
            !reasons.has(id) &&
            typeof item.reason === "string"
          ) {
            reasons.set(
              id,
              item.reason.trim().slice(0, 160)
            );
          }
        }
      }

      const picks = selectedProducts.map(product => ({
        id: product.id,
        reason: reasons.get(Number(product.id)) ||
          fallbackReason(product, recipient, interests)
      }));

      return res.status(200).json({ picks });

    } catch (aiError) {
      console.error("GiftGuru AI reason error:", aiError);

      return res.status(200).json({
        picks: fallbackPicks
      });
    }

  } catch (error) {
    console.error("GiftGuru chat error:", error);

    return res.status(500).json({
      error: "Something went wrong. Please try again."
    });
  }
};
