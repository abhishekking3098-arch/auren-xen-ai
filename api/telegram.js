export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) {
    return res.status(500).json({ error: 'TELEGRAM_BOT_TOKEN not configured on Vercel.' });
  }

  try {
    const { chatId, text } = req.body || {};
    const cleanId = String(chatId || '').trim();
    const cleanText = String(text || '').trim();

    if (!cleanId || !cleanText) {
      return res.status(400).json({ error: 'Missing chatId or message text.' });
    }

    const tgRes = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: cleanId,
        text: cleanText.slice(0, 3500),
        parse_mode: 'HTML',
        disable_web_page_preview: true
      })
    });

    const data = await tgRes.json();
    if (!tgRes.ok || !data.ok) {
      return res.status(400).json({
        error: data.description || 'Telegram rejected the message. Did you tap /start in your bot?'
      });
    }

    return res.status(200).json({ ok: true });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Server error sending Telegram alert.' });
  }
}
