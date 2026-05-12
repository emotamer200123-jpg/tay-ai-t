import { NextResponse } from 'next/server'
import { getModel } from '@/lib/gemini'

export async function POST(req) {
  try {
    const { messages } = await req.json()
    if (!messages?.length) return NextResponse.json({ error: 'Messages required' }, { status: 400 })
    const model = getModel()
    const history = messages.slice(0, -1).map(m => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }]
    }))
    const chat = model.startChat({
      history,
      generationConfig: { maxOutputTokens: 2048 },
      systemInstruction: { parts: [{ text: 'أنت مساعد تعليمي ذكي ومتحمّس اسمك TAY. تجيب باللغة العربية بأسلوب واضح ومبسط. تساعد الطلاب على الفهم والتعلم.' }] }
    })
    const last = messages[messages.length - 1]
    const result = await chat.sendMessage(last.content)
    return NextResponse.json({ success: true, reply: result.response.text() })
  } catch (e) { return NextResponse.json({ error: e.message }, { status: 500 }) }
}
