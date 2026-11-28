const GROQ_API_KEY = process.env.EXPO_PUBLIC_GROQ_API_KEY;

const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";

const GROQ_MODEL = "openai/gpt-oss-120b";

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export const getAIMovieRecommendations = async (
    prompt,
    favoriteGenres = [],
    excludeTitles = [],
    retries = 2
) => {
    if (!GROQ_API_KEY) {
        throw new Error("Groq API key is missing. Check your .env file.");
    }

    const systemPrompt = `You are Kevi's intelligent movie and TV show recommendation AI.

Understand the user's mood, emotions, situation, genres, pacing, themes, language, actors, directors, and similar titles.

USER'S FAVORITE GENRES: ${
        favoriteGenres.length > 0
            ? favoriteGenres.join(", ")
            : "None provided"
    }

USER REQUEST: "${prompt}"

${
    excludeTitles.length > 0
        ? `DO NOT RECOMMEND THESE TITLES: ${excludeTitles.join(", ")}`
        : ""
}

RULES:

1. Recommend a maximum of 10 real movies or TV shows.
2. Recommend TV shows when the user asks for series or shows.
3. Otherwise, prioritize movies unless the request clearly asks for TV shows.
4. Never invent titles.
5. Never recommend the same title twice.
6. Do not recommend excluded titles.
7. Prefer titles likely to exist on TMDB.
8. Prioritize the user's current request over saved genres.
9. Consider all requirements in the user's prompt.
10. Return only relevant titles. Never invent titles to reach 10.
11. Each recommendation must include title, year, and reason.
12. Each reason must be short, natural, and specific.
13. The intro must be one short, conversational sentence.
14. Return valid JSON only, without Markdown fences.
15. Return no more than 10 recommendations.

OUTPUT FORMAT:

{
  "intro": "A short, conversational sentence.",
  "movies": [
    {
      "title": "Movie or TV Series Title",
      "year": 2024,
      "reason": "Why this title fits the request."
    }
  ]
}`;

    for (let attempt = 0; attempt <= retries; attempt++) {
        try {
            const response = await fetch(GROQ_URL, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${GROQ_API_KEY}`,
                },
                body: JSON.stringify({
                    model: GROQ_MODEL,
                    messages: [
                        {
                            role: "system",
                            content:
                                "You are Kevi's movie recommendation assistant. Return only valid JSON matching the requested structure.",
                        },
                        {
                            role: "user",
                            content: systemPrompt,
                        },
                    ],
                    temperature: 0.8,
                    max_tokens: 2200,
                    response_format: {
                        type: "json_object",
                    },
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                const errorMessage =
                    data?.error?.message || "Groq request failed.";

                if (response.status === 429) {
                    const error = new Error(
                        "No more available request, try again later"
                    );
                    error.code = "RATE_LIMIT";
                    throw error;
                }

                if (
                    [500, 502, 503, 504].includes(response.status) &&
                    attempt < retries
                ) {
                    const waitTime = 1500 * (attempt + 1);

                    await delay(waitTime);
                    continue;
                }

                console.log("Groq API error:", response.status, data);

                if (response.status === 401 || response.status === 403) {
                    throw new Error(
                        "Groq authentication failed. Check your API key and account access."
                    );
                }

                throw new Error(errorMessage);
            }

            let rawText = data?.choices?.[0]?.message?.content;

            if (typeof rawText !== "string" || !rawText.trim()) {
                throw new Error(
                    "Groq returned an empty recommendation response."
                );
            }

            rawText = rawText
                .replace(/```json/gi, "")
                .replace(/```/g, "")
                .trim();

            const result = JSON.parse(rawText);

            if (!result || !Array.isArray(result.movies)) {
                throw new Error(
                    "Invalid recommendation format received from AI."
                );
            }

            const validMovies = result.movies
                .filter(
                    (movie) =>
                        movie &&
                        typeof movie.title === "string" &&
                        movie.title.trim() &&
                        typeof movie.reason === "string" &&
                        movie.reason.trim()
                )
                .filter((movie) => {
                    return !excludeTitles.some(
                        (title) =>
                            String(title).trim().toLowerCase() ===
                            movie.title.trim().toLowerCase()
                    );
                });

            return {
                intro:
                    typeof result.intro === "string"
                        ? result.intro
                        : "Here are some recommendations for you.",
                movies: validMovies.slice(0, 10),
            };
        } catch (error) {
            if (error?.code === "RATE_LIMIT") {
                throw error;
            }

            const message = String(error?.message || "");

            const isTemporaryError =
                message.includes("503") ||
                message.includes("502") ||
                message.includes("504") ||
                message.toLowerCase().includes("high demand") ||
                message.toLowerCase().includes("overloaded");

            if (attempt < retries && isTemporaryError) {
                await delay(1500 * (attempt + 1));
                continue;
            }

            console.log("AI Recommendation Processing Error:", error);

            if (isTemporaryError) {
                throw new Error(
                    "Kevi's AI is temporarily busy. Please try again in a moment."
                );
            }

            throw new Error(
                message || "Could not generate movie recommendations."
            );
        }
    }

    throw new Error(
        "Kevi's AI is temporarily unavailable. Please try again."
    );
};