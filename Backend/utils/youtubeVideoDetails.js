// utils/youtubeVideoDetails.js
// Fetches durationSeconds and viewCount from YouTube Data API v3's `videos`
// endpoint in batches of 50 (the API maximum per request).

const BATCH_SIZE = 50;

// Parses an ISO 8601 duration string (e.g. "PT12M34S", "PT1H2M3S", "P1DT2H")
// into total seconds. Returns null for missing or unparseable values.
function parseIsoDuration(iso) {
  if (typeof iso !== "string") return null;
  const match = iso.match(
    /^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?$/
  );
  if (
    !match ||
    (match[1] === undefined &&
      match[2] === undefined &&
      match[3] === undefined &&
      match[4] === undefined)
  ) {
    return null;
  }
  const days = Number(match[1] || 0);
  const hours = Number(match[2] || 0);
  const minutes = Number(match[3] || 0);
  const seconds = Number(match[4] || 0);
  return days * 86400 + hours * 3600 + minutes * 60 + seconds;
}

// Given an array of YouTube video IDs, returns a Map of
//   videoId -> { durationSeconds: number | null, viewCount: number | null }
async function fetchVideoDetails(videoIds, apiKey) {
  const detailsById = new Map();
  if (!apiKey) return detailsById;

  const uniqueIds = [...new Set(videoIds.filter(Boolean))];
  for (let i = 0; i < uniqueIds.length; i += BATCH_SIZE) {
    const batch = uniqueIds.slice(i, i + BATCH_SIZE);
    const url = new URL("https://www.googleapis.com/youtube/v3/videos");
    url.searchParams.set("part", "contentDetails,statistics");
    url.searchParams.set("id", batch.join(","));
    url.searchParams.set("key", apiKey);

    const res = await fetch(url);
    let data;
    try {
      data = await res.json();
    } catch {
      throw new Error(`YouTube videos API returned HTTP ${res.status} with non-JSON body`);
    }

    if (!res.ok || data.error) {
      const msg = data.error?.message || `HTTP ${res.status}`;
      const code = data.error?.code ? ` (code ${data.error.code})` : "";
      throw new Error(`YouTube videos API error: ${msg}${code}`);
    }

    for (const item of data.items || []) {
      const durationSeconds = parseIsoDuration(item.contentDetails?.duration);
      const rawViews = item.statistics?.viewCount;
      const parsedViews = rawViews !== undefined ? Number(rawViews) : null;
      const viewCount = Number.isFinite(parsedViews) ? parsedViews : null;

      detailsById.set(item.id, { durationSeconds, viewCount });
    }
  }

  return detailsById;
}

module.exports = { parseIsoDuration, fetchVideoDetails };
