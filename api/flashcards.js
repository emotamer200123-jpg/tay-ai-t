import { GoogleGenerativeAI } from '@google/generative-ai';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    const { text, count = 8 } = req.body;

    if (!text || typeof text !== 'string' || text.trim().length === 0) {
      return res.status(400).json({ error: 'Text is required' });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: 'API key not configured' });
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

    const prompt = `أنت مساعد أكاديمي محترف. بناءً على النص التالي، أنشئ ${count} بطاقات تعليمية (Flashcards) باللغة العربية.

يجب أن يكون الرد بتنسيق JSON بالضبط كالتالي (لا تضف أي نص خارج JSON):
{
  "flashcards": [
    {
      "front": "السؤال أو المصطلح",
      "back": "الإجابة أو التعريف",
      "category": "الفئة أو الموضوع"
    }
  ]
}

ركّز على المفاهيم الأساسية والمصطلحات المهمة والحقائق الرئيسية.

النص:
${text.substring(0, 15000)}`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    let rawText = response.text();

    rawText = rawText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();

    let flashcardData;
    try {
      flashcardData = JSON.parse(rawText);
    } catch (parseError) {
      const jsonMatch = rawText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        flashcardData = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('Failed to parse flashcards JSON');
      }
    }

    return res.status(200).json({ success: true, flashcards: flashcardData });
  } catch (error) {
    console.error('[Flashcards API Error]:', error);
    return res.status(500).json({
      error: 'Failed to generate flashcards',
      details: error.message
    });
  }
}
