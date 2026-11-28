export default async function handler(req, res) {
    const { video_id, tmdb, s, e } = req.query;

    if (!video_id) {
        return res.status(400).send("Missing video_id parameter.");
    }

    // Build the direct SuperEmbed source URL
    let streamUrl = `https://multiembed.mov/directstream.php?video_id=${video_id}`;
    if (tmdb) streamUrl += `&tmdb=${tmdb}`;
    if (s && e) streamUrl += `&s=${s}&e=${e}`;

    try {
        // Fetch the raw player content server-side to bypass iframe blocking
        const response = await fetch(streamUrl, {
            headers: {
                "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
                "Referer": "https://multiembed.mov/"
            }
        });

        const html = await response.text();

        // Send the fetched HTML straight back to the browser/app
        res.setHeader("Content-Type", "text/html; charset=utf-8");
        res.status(200).send(html);
    } catch (error) {
        console.error("Error fetching stream:", error);
        res.status(500).send("Failed to load video player stream.");
    }
}