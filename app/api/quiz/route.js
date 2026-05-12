import { NextResponse } from 'next/server'
import { getModel } from '@/lib/gemini'

export async function POST(req) {
  try {
    const { text, count = 5 } = await req.json()
    if (!text?.trim()) return NextResponse.json({ error: 'النص مطلوب' }, { status: 400 })
    const model = getModel()
    const prompt = `أنشئ ${count} أسئلة MCQ باللغة العربية بناءً على النص. رد بـ JSON فقط:\n{"questions":[{"question":"...","options":["أ) ...","ب) ...","ج) ...","د) ..."],"correct":0,"explanation":"..."}]}\n\nالنص:\n${text.substring(0, 15000)}`
    const result = await model.generateContent(prompt)
    let raw = result.response.text().replace(/```json\n?/g, '').replace(/```\n?/g, '').trim()
    const match = raw.match(/\{[\s\S]*\}/)
    const quiz = JSON.parse(match ? match[0] : raw)
    return NextResponse.json({ success: true, quiz })
  } catch (e) { return NextResponse.json({ error: e.message }, { status: 500 }) }
}
