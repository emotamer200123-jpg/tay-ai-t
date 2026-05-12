import './globals.css'

export const metadata = {
  title: 'TAY.AI — منصة التعلم الذكي',
  description: 'منصة تعليمية ذكية مدعومة بـ Gemini AI — ملخصات، اختبارات، شرح مبسط',
}

export default function RootLayout({ children }) {
  return (
    <html lang="ar" dir="rtl" className="dark">
      <body className="min-h-screen bg-dark-900 text-slate-200 antialiased">
        <div className="fixed inset-0 pointer-events-none z-0">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-brand-500/10 rounded-full blur-3xl" />
          <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-emerald-500/8 rounded-full blur-3xl" />
        </div>
        <div className="relative z-10">{children}</div>
      </body>
    </html>
  )
}
