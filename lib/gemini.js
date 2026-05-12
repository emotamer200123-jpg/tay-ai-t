import { GoogleGenerativeAI } from '@google/generative-ai'

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY)

export function getModel(modelName = 'gemini-2.5-flash') {
  return genAI.getGenerativeModel({ model: modelName })
}

export function stripJSON(raw) {
  return raw.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim()
}

export function parseJSON(raw) {
  const cleaned = stripJSON(raw)
  const match = cleaned.match(/\{[\s\S]*\}|\[[\s\S]*\]/)
  return JSON.parse(match ? match[0] : cleaned)
}
