import { GoogleGenerativeAI } from '@google/generative-ai';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    const { text } = req.body;

    if (!text || typeof text !== 'string' || text.trim().length === 0) {
      return res.status(400).json({ error: 'Text is required' });
    }

    if (text.length > 50000) {
      return res.status(400).json({ error: 'Text is too long (max 50,000 characters)' });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: 'API key not configured' });
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

    const prompt = `أنت مساعد أكاديمي محترف متخصص في مساعدة الطلاب. 
قدّم ملخصاً شاملاً ومنظماً للنص التالي باللغة العربية مع:
- **المقدمة**: نظرة عامة على الموضوع
- **النقاط الرئيسية**: أهم الأفكار مرقمة
- **المفاهيم الأساسية**: الكلمات والمصطلحات المهمة
- **الخلاصة**: ما يجب تذكره

النص:
${text.substring(0, 15000)}`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const summary = response.text();

    return res.status(200).json({ success: true, summary });
  } catch (error) {
    console.error('[Summary API Error]:', error);
    return res.status(500).json({
      error: 'Failed to generate summary',
      details: error.message
    });
  }
}
