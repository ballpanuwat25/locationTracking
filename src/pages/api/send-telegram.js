// pages/api/send-telegram.js
export default async function handler(req, res) {
    if (req.method !== "POST") {
      return res.status(405).json({ error: "Method not allowed" });
    }
  
    try {
      const token = '7242650420:AAGLU87lKsjS6ydlS2Bb0gJ6XkiT5kUmmto';
      const chatId = '1927558824';
      if (!token || !chatId) {
        return res.status(500).json({ error: "Bot token or chat id not configured" });
      }
  
      const body = req.body || {};
      // body can be: { text } OR { lat, lon, text }
      const { text, lat, lon, parse_mode = "HTML" } = body;
  
      const baseUrl = `https://api.telegram.org/bot${token}`;
  
      // 1) ถ้ามี lat+lon ให้ส่ง location ก่อน (optional)
      if (lat != null && lon != null) {
        const locUrl = `${baseUrl}/sendLocation`;
        await fetch(locUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            chat_id: chatId,
            latitude: Number(lat),
            longitude: Number(lon),
          }),
        });
        // continue to send text (summary) below
      }
  
      if (text) {
        const msgUrl = `${baseUrl}/sendMessage`;
        const payload = {
          chat_id: chatId,
          text,
          parse_mode, // "HTML" or "MarkdownV2"
        };
  
        const r = await fetch(msgUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
  
        const data = await r.json();
        if (!data.ok) {
          console.error("Telegram API error:", data);
          return res.status(500).json({ error: "Telegram API error", details: data });
        }
        return res.status(200).json({ ok: true, result: data.result });
      }
  
      return res.status(400).json({ error: "Nothing to send (provide text or lat+lon)" });
    } catch (err) {
      console.error("send-telegram error:", err);
      return res.status(500).json({ error: "Internal server error" });
    }
  }
  