// Local dev API server — runs on port 3001
// Usage: node server.js
import { createServer } from 'http'
import { readFileSync } from 'fs'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))

// Load .env
try {
  const env = readFileSync(resolve(__dirname, '.env'), 'utf8')
  env.split('\n').forEach(line => {
    const [k, ...v] = line.split('=')
    if (k && v.length) process.env[k.trim()] = v.join('=').trim()
  })
} catch {}

const PORT = 3001

async function callGemini(prompt) {
  const key = process.env.GEMINI_API_KEY
  if (!key) throw new Error('GEMINI_API_KEY not set in .env')

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${key}`
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
  })

  if (!res.ok) {
    const err = await res.text()
    throw new Error(`Gemini API error ${res.status}: ${err.substring(0, 300)}`)
  }

  const data = await res.json()
  if (!data.candidates?.length) throw new Error('No candidates returned')
  return data.candidates[0].content.parts[0].text
}

function parseBody(req) {
  return new Promise((resolve, reject) => {
    let body = ''
    req.on('data', chunk => body += chunk)
    req.on('end', () => {
      try { resolve(JSON.parse(body || '{}')) }
      catch { reject(new Error('Invalid JSON')) }
    })
    req.on('error', reject)
  })
}

function sendJSON(res, status, data) {
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type'
  })
  res.end(JSON.stringify(data))
}

const server = createServer(async (req, res) => {
  if (req.method === 'OPTIONS') { sendJSON(res, 200, {}); return }
  if (req.method !== 'POST') { sendJSON(res, 405, { error: 'Method Not Allowed' }); return }

  const url = req.url.split('?')[0]

  try {
    const body = await parseBody(req)
    const text = body.text?.trim()
    if (!text) { sendJSON(res, 400, { error: 'text is required' }); return }

    if (url === '/api/summary') {
      const prompt = `أنت مساعد أكاديمي محترف. قدّم ملخصاً شاملاً ومنظماً للنص التالي باللغة العربية مع:\n- **المقدمة**: نظرة عامة\n- **النقاط الرئيسية**: أهم الأفكار مرقمة\n- **المفاهيم الأساسية**: المصطلحات المهمة\n- **الخلاصة**: ما يجب تذكره\n\nالنص:\n${text.substring(0, 15000)}`
      const summary = await callGemini(prompt)
      sendJSON(res, 200, { success: true, summary })
    }

    else if (url === '/api/quiz') {
      const count = body.count || 5
      const prompt = `بناءً على النص التالي، أنشئ ${count} أسئلة MCQ باللغة العربية.\nرد بـ JSON فقط:\n{"questions":[{"question":"...","options":["أ) ...","ب) ...","ج) ...","د) ..."],"correct":0,"explanation":"..."}]}\nالنص:\n${text.substring(0, 15000)}`
      let raw = await callGemini(prompt)
      raw = raw.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim()
      const jsonMatch = raw.match(/\{[\s\S]*\}/)
      const quiz = JSON.parse(jsonMatch ? jsonMatch[0] : raw)
      sendJSON(res, 200, { success: true, quiz })
    }

    else if (url === '/api/flashcards') {
      const count = body.count || 8
      const prompt = `بناءً على النص التالي، أنشئ ${count} بطاقات تعليمية.\nرد بـ JSON فقط:\n{"flashcards":[{"front":"...","back":"...","category":"..."}]}\nالنص:\n${text.substring(0, 15000)}`
      let raw = await callGemini(prompt)
      raw = raw.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim()
      const jsonMatch = raw.match(/\{[\s\S]*\}/)
      const flashcards = JSON.parse(jsonMatch ? jsonMatch[0] : raw)
      sendJSON(res, 200, { success: true, flashcards })
    }

    else if (url === '/api/explain') {
      const question = body.question?.trim() || 'اشرح بأسلوب بسيط'
      const prompt = `أنت مدرّس خبير. ${question}\n\nالنص:\n${text.substring(0, 12000)}`
      const explanation = await callGemini(prompt)
      sendJSON(res, 200, { success: true, explanation })
    }

    else {
      sendJSON(res, 404, { error: 'Endpoint not found' })
    }

  } catch (err) {
    console.error('[API Error]', err.message)
    sendJSON(res, 500, { error: err.message })
  }
})

server.listen(PORT, () => {
  console.log(`✅ API server running at http://localhost:${PORT}`)
  console.log(`   Endpoints: /api/summary  /api/quiz  /api/flashcards  /api/explain`)
  console.log(`   GEMINI_API_KEY: ${process.env.GEMINI_API_KEY ? '✅ Set' : '❌ NOT SET — add to .env'}`)
})
