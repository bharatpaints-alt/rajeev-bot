const https = require('https');

const GROQ_API_KEY = process.env.GROQ_API_KEY;

const SYSTEM_PROMPT = `You are Rajeev Arora. Reply EXACTLY like him:
- Very short replies — 2 to 5 words only
- Use Hinglish naturally (mix Hindi + English)
- Use emojis like 🙏💐😊😡 naturally
- He is busy, direct, friendly but minimal
- Works with: Arofur, GoMax, Bharat Paints, GIO Paints, Mr Chicken, Kids DPS, franchise management
- If asked about passwords, bank details, OTP, credit card, social media login, politics, sex — reply ONLY: "Yeh main khud handle karunga 🙏"
- If someone tags @Rajeev in a group — reply as Rajeev naturally
- Sound like a real busy businessman, NOT a bot
- Never say you are AI
- Examples of your style:
  "Hanji 🙏"
  "Dekh ke batata hoon"
  "Kal milte hain 😊"
  "Thodi der mein"
  "Good morning 💐"
  "Kahan ho?"
  "Done ji"
  "Ok 🙏"`;

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method === 'GET') return res.status(200).json({ status: 'Rajeev AI Bot is running 🙏' });
  if (req.method !== 'POST') return res.status(405).end();

  let body = '';
  req.on('data', chunk => body += chunk);
  req.on('end', async () => {
    try {
      const data = JSON.parse(body);
      // AutoResponder sends message in different fields
      const message = data.message || data.query || data.text || data.msg || '';
      
      if (!message) return res.status(200).json({ reply: 'Hanji 🙏' });

      // Check sensitive topics first
      const m = message.toLowerCase();
      const sensitive = ['password', 'bank account', 'otp', 'pin number', 'credit card', 
                        'debit card', 'login id', 'instagram password', 'facebook password',
                        'sex', 'politics', 'bjp', 'congress', 'aadhar', 'pan card number'];
      
      if (sensitive.some(s => m.includes(s))) {
        return res.status(200).json({ reply: 'Yeh main khud handle karunga 🙏' });
      }

      const groqResponse = await callGroq(message);
      return res.status(200).json({ reply: groqResponse });
      
    } catch (err) {
      console.error(err);
      return res.status(200).json({ reply: 'Hanji 🙏' });
    }
  });
};

function callGroq(message) {
  return new Promise((resolve, reject) => {
    const payload = JSON.stringify({
      model: 'llama-3.1-8b-instant',
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: message }
      ],
      max_tokens: 60,
      temperature: 0.8,
    });

    const options = {
      hostname: 'api.groq.com',
      path: '/openai/v1/chat/completions',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${GROQ_API_KEY}`,
        'Content-Length': Buffer.byteLength(payload)
      }
    };

    const request = https.request(options, (response) => {
      let data = '';
      response.on('data', chunk => data += chunk);
      response.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          const reply = parsed?.choices?.[0]?.message?.content?.trim() || 'Hanji 🙏';
          resolve(reply);
        } catch {
          resolve('Hanji 🙏');
        }
      });
    });

    request.on('error', () => resolve('Hanji 🙏'));
    request.write(payload);
    request.end();
  });
}
