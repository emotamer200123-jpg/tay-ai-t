import { NextResponse } from 'next/server'
import { getModel } from '@/lib/gemini'

export async function POST(req) {
  try {
    const { text } = await req.json()
    if (!text?.trim()) return NextResponse.json({ error: 'النص مطلوب' }, { status: 400 })
    const model = getModel()
    const prompt = `أنت مساعد أكاديمي محترف. قدّم ملخصاً شاملاً ومنظماً للنص التالي باللغة العربية مع:\n- المقدمة\n- النقاط الرئيسية مرقمة\n- المفاهيم الأساسية\n- الخلاصة\n\nالنص:\n${text.substring(0, 15000)}`
    const result = await model.generateContent(prompt)
    return NextResponse.json({ success: true, summary: result.response.text() })
  } catch (e) { return NextResponse.json({ error: e.message }, { status: 500 }) }
}
