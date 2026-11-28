export default async function handler(req, res) {
  const { id, isTV, s = 1, e = 1 } = req.query;

  if (!id) {
    return res.status(400).json({ error: 'Missing movie/show ID' });
  }

  try {
    let streamUrl = null;

    // Use the reliable endpoint pattern
    const endpoint = isTV === 'true'
      ? `https://vidsrcme-api.vercel.app/vsrcme/${id}?s=${s}&e=${e}`
      : `https://vidsrcme-api.vercel.app/vsrcme/${id}`;

    console.log(`Fetching from scraper: ${endpoint}`);

    const response = await fetch(endpoint, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Referer': 'https://vidsrc.xyz/',
        'Accept': 'application/json, text/plain, */*'
      }
    });

    const text = await response.text();
    console.log(`Scraper raw response length: ${text.length}`);

    try {
      const data = JSON.parse(text);
      // Look for the stream property in common JSON response structures
      if (data?.sources?.[0]?.data?.stream) {
        streamUrl = data.sources[0].data.stream;
      } else if (data?.sources?.[0]?.url) {
        streamUrl = data.sources[0].url;
      } else if (data?.url) {
        streamUrl = data.url;
      }
    } catch (parseError) {
      console.error('Failed to parse scraper JSON:', parseError.message);
    }

    if (!streamUrl) {
      return res.status(404).json({ 
        error: 'Scraper returned no stream sources. The movie ID might be invalid or unsupported.' 
      });
    }

    return res.status(200).json({ downloadUrl: streamUrl });
  } catch (error) {
    console.error('Vercel function error:', error.message);
    return res.status(500).json({ error: error.message });
  }
}