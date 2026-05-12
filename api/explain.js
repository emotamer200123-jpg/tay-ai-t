import { GoogleGenerativeAI } from '@google/generative-ai';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    const { text, question } = req.body;

    if (!text || typeof text !== 'string' || text.trim().length === 0) {
      return res.status(400).json({ error: 'Text is required' });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: 'API key not configured' });
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

    const userQuestion = question && question.trim()
      ? question
      : 'اشرح هذا المحتوى بأسلوب بسيط وسهل الفهم';

    const prompt = `أنت مدرّس خبير ومتحمّس يشرح المعلومات بطريقة مبسطة وجذابة للطلاب. 

المطلوب: ${userQuestion}

استخدم:
- أسلوباً ودوداً وتشجيعياً
- أمثلة من الحياة اليومية لتوضيح المفاهيم
- تشبيهات بسيطة إذا كانت الفكرة معقدة
- نقاط مرقمة للخطوات أو المفاهيم المتسلسلة

النص المرجعي:
${text.substring(0, 12000)}`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const explanation = response.text();

    return res.status(200).json({ success: true, explanation });
  } catch (error) {
    console.error('[Explain API Error]:', error);
    return res.status(500).json({
      error: 'Failed to generate explanation',
      details: error.message
    });
  }
}
