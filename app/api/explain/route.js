import { NextResponse } from 'next/server'
import { getModel } from '@/lib/gemini'

export async function POST(req) {
  try {
    const { text, question } = await req.json()
    if (!text?.trim()) return NextResponse.json({ error: 'النص مطلوب' }, { status: 400 })
    const model = getModel()
    const q = question?.trim() || 'اشرح هذا المحتوى بأسلوب بسيط مع أمثلة من الحياة اليومية'
    const result = await model.generateContent(`أنت مدرّس خبير ومتحمّس. ${q}\n\nالنص:\n${text.substring(0, 12000)}`)
    return NextResponse.json({ success: true, explanation: result.response.text() })
  } catch (e) { return NextResponse.json({ error: e.message }, { status: 500 }) }
}
