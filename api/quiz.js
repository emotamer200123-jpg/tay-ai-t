import { GoogleGenerativeAI } from '@google/generative-ai';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    const { text, count = 5 } = req.body;

    if (!text || typeof text !== 'string' || text.trim().length === 0) {
      return res.status(400).json({ error: 'Text is required' });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: 'API key not configured' });
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

    const prompt = `أنت مساعد أكاديمي محترف. بناءً على النص التالي، أنشئ ${count} أسئلة اختيار من متعدد (MCQ) باللغة العربية.

يجب أن يكون الرد بتنسيق JSON بالضبط كالتالي (لا تضف أي نص خارج JSON):
{
  "questions": [
    {
      "question": "نص السؤال هنا",
      "options": ["أ) الخيار الأول", "ب) الخيار الثاني", "ج) الخيار الثالث", "د) الخيار الرابع"],
      "correct": 0,
      "explanation": "شرح الإجابة الصحيحة"
    }
  ]
}

حيث "correct" هو رقم الخيار الصحيح (0 للأول، 1 للثاني، إلخ).

النص:
${text.substring(0, 15000)}`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    let rawText = response.text();

    // Clean up JSON response
    rawText = rawText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();

    let quizData;
    try {
      quizData = JSON.parse(rawText);
    } catch (parseError) {
      // Try to extract JSON from the response
      const jsonMatch = rawText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        quizData = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('Failed to parse quiz JSON');
      }
    }

    return res.status(200).json({ success: true, quiz: quizData });
  } catch (error) {
    console.error('[Quiz API Error]:', error);
    return res.status(500).json({
      error: 'Failed to generate quiz',
      details: error.message
    });
  }
}
