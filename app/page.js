'use client'
import { useState } from 'react'
import dynamic from 'next/dynamic'
import Header    from '@/components/Header'
import AIStudy   from '@/components/AIStudy'
import Dashboard from '@/components/Dashboard'
import Courses   from '@/components/Courses'
import FunZone   from '@/components/FunZone'

// Load music widget client-side only (uses DOM audio)
const MusicWidget = dynamic(() => import('@/components/MusicWidget'), { ssr: false })

export default function Home() {
  const [tab, setTab] = useState('ai')

  const addPoints = (pts) => {
    const cur = parseInt(localStorage.getItem('tay_points') || '0')
    const n   = cur + pts
    localStorage.setItem('tay_points', n)
    localStorage.setItem('tay_level', Math.floor(n / 100) + 1)
    const s = parseInt(localStorage.getItem('tay_sessions') || '0')
    localStorage.setItem('tay_sessions', s + 1)
  }

  return (
    <>
      <Header activeTab={tab} onTabChange={setTab} />
      <main style={{ position: 'relative', zIndex: 1 }}>
        {tab === 'ai'        && <AIStudy   onPointsAdd={addPoints} />}
        {tab === 'dashboard' && <Dashboard />}
        {tab === 'courses'   && <Courses   />}
        {tab === 'fun'       && <FunZone   />}
      </main>
      <MusicWidget />
    </>
  )
}
