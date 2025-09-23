import axios from "axios";

export async function generateAISEO({ title, description, category, city }) {
  const prompt = `
You are an SEO assistant for a Moroccan rental marketplace (RENTS.ma).
Generate SEO data in English.

Listing:
- Title: ${title}
- Description: ${description}
- Category: ${category}
- City: ${city}

Return JSON in this format:
{
  "seoTitle": "...",
  "seoDescription": "...",
  "keywords": "...",
  "altText": "...",
  "faq": [
    {"q": "...", "a": "..."},
    {"q": "...", "a": "..."}
  ]
}
`;

  try {
    const response = await axios.post(
      "https://api.openai.com/v1/chat/completions",
      {
        model: "gpt-4.1-mini", // cheap & fast for SEO
        messages: [{ role: "user", content: prompt }],
        temperature: 0.7,
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.NEXT_PUBLIC_OPENAI_KEY}`, // ⚡ use NEXT_PUBLIC_ key for client-side
          "Content-Type": "application/json",
        },
      }
    );

    const content = response.data.choices[0].message.content;
    return JSON.parse(content);
  } catch (error) {
    console.error("AI SEO error:", error.response?.data || error.message);
    return null;
  }
}
