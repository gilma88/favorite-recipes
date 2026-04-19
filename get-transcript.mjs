const url = process.argv[2];
if (!url) {
  console.error('Usage: node get-transcript.mjs <youtube-url>');
  process.exit(1);
}

const match = url.match(/(?:v=|shorts\/)([a-zA-Z0-9_-]{11})/);
if (!match) {
  console.error('Could not extract video ID from URL');
  process.exit(1);
}
const videoId = match[1];

const CLIENT_VERSION = '20.10.38';
const ANDROID_UA = `com.google.android.youtube/${CLIENT_VERSION} (Linux; U; Android 14)`;
const BROWSER_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';

async function fetchViaInnerTube(videoId) {
  const res = await fetch('https://www.youtube.com/youtubei/v1/player?prettyPrint=false', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'User-Agent': ANDROID_UA },
    body: JSON.stringify({
      context: { client: { clientName: 'ANDROID', clientVersion: CLIENT_VERSION } },
      videoId,
    }),
  });
  const data = await res.json();
  return data?.captions?.playerCaptionsTracklistRenderer?.captionTracks ?? null;
}

async function fetchViaWebPage(videoId) {
  const res = await fetch(`https://www.youtube.com/watch?v=${videoId}`, {
    headers: { 'User-Agent': BROWSER_UA, 'Accept-Language': 'en-US,en;q=0.9' },
  });
  const html = await res.text();
  const marker = '"captionTracks":';
  const idx = html.indexOf(marker);
  if (idx === -1) return null;
  try {
    const slice = html.slice(idx + marker.length);
    const arr = JSON.parse(slice.slice(0, slice.indexOf(']') + 1));
    return arr;
  } catch {
    return null;
  }
}

async function extractText(tracks) {
  if (!tracks?.length) return null;
  const captionUrl = tracks[0].baseUrl;
  const xml = await (await fetch(captionUrl, { headers: { 'User-Agent': BROWSER_UA } })).text();
  const texts = [];
  const re = /<(?:text|p)[^>]*>([\s\S]*?)<\/(?:text|p)>/g;
  let m;
  while ((m = re.exec(xml)) !== null) {
    const clean = m[1]
      .replace(/<[^>]+>/g, '')
      .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
      .replace(/&#39;/g, "'").replace(/&quot;/g, '"')
      .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
      .trim();
    if (clean) texts.push(clean);
  }
  return texts.length ? texts.join(' ') : null;
}

try {
  let tracks = await fetchViaInnerTube(videoId);
  if (!tracks?.length) tracks = await fetchViaWebPage(videoId);
  const transcript = await extractText(tracks);
  if (!transcript) {
    console.error('TRANSCRIPT_UNAVAILABLE: No captions found for this video');
    process.exit(2);
  }
  console.log(transcript);
} catch (e) {
  console.error('TRANSCRIPT_UNAVAILABLE: ' + e.message);
  process.exit(2);
}
