import { NextResponse } from 'next/server'
import { getModel } from '@/lib/gemini'

export async function POST(req) {
  try {
    const { text, count = 8 } = await req.json()
    if (!text?.trim()) return NextResponse.json({ error: 'النص مطلوب' }, { status: 400 })
    const model = getModel()
    const prompt = `أنشئ ${count} بطاقات تعليمية باللغة العربية. رد بـ JSON فقط:\n{"flashcards":[{"front":"...","back":"...","category":"..."}]}\n\nالنص:\n${text.substring(0, 15000)}`
    const result = await model.generateContent(prompt)
    let raw = result.response.text().replace(/```json\n?/g, '').replace(/```\n?/g, '').trim()
    const match = raw.match(/\{[\s\S]*\}/)
    const flashcards = JSON.parse(match ? match[0] : raw)
    return NextResponse.json({ success: true, flashcards })
  } catch (e) { return NextResponse.json({ error: e.message }, { status: 500 }) }
}
