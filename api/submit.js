// api/submit.js — Vercel serverless function (Node.js)
// Accepts { brief: string } and delivers it to Telegram.

const TELEGRAM_API = 'https://api.telegram.org/bot';
const MAX_CHUNK = 4000; // Telegram limit is 4096; keep margin for safety.

module.exports = async function handler(req, res) {
  // Only POST
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  // Env vars (set in Vercel dashboard)
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) {
    return res.status(500).json({ ok: false, error: 'Server not configured' });
  }

  // Parse body (Vercel auto-parses JSON when Content-Type is set)
  const brief = req.body && req.body.brief;
  if (typeof brief !== 'string' || brief.trim().length === 0) {
    return res.status(400).json({ ok: false, error: 'Missing brief' });
  }

  // Hard cap — never accept an absurdly large payload
  if (brief.length > 20000) {
    return res.status(413).json({ ok: false, error: 'Brief too large' });
  }

  // Split into Telegram-safe chunks on newline boundaries when possible
  const chunks = splitForTelegram(brief, MAX_CHUNK);

  try {
    for (let i = 0; i < chunks.length; i++) {
      const part = chunks.length > 1
        ? `(${i + 1}/${chunks.length})\n${chunks[i]}`
        : chunks[i];

      const r = await fetch(`${TELEGRAM_API}${token}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: chatId,
          text: part,
          disable_web_page_preview: true
        })
      });

      if (!r.ok) {
        const info = await r.text();
        console.error('Telegram error:', r.status, info);
        return res.status(502).json({ ok: false, error: 'Telegram rejected the message' });
      }
    }

    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error('Delivery error:', err);
    return res.status(500).json({ ok: false, error: 'Delivery failed' });
  }
};

// splitForTelegram: split a long string into chunks under `max`,
// preferring to break at newlines so each message stays readable.
function splitForTelegram(text, max) {
  if (text.length <= max) return [text];

  const chunks = [];
  let rest = text;

  while (rest.length > max) {
    // Look for the last newline before the limit
    let cut = rest.lastIndexOf('\n', max);
    if (cut < max * 0.5) cut = max; // no good newline — hard cut
    chunks.push(rest.slice(0, cut));
    rest = rest.slice(cut).replace(/^\n+/, '');
  }
  if (rest.length) chunks.push(rest);

  return chunks;
}