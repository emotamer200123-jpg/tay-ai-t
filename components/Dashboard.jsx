'use client'
import { useEffect, useState } from 'react'
import styles from './Dashboard.module.css'

export default function Dashboard() {
  const [points,   setPoints]   = useState(0)
  const [level,    setLevel]    = useState(1)
  const [sessions, setSessions] = useState(0)
  const [history,  setHistory]  = useState([])

  useEffect(() => {
    setPoints(parseInt(localStorage.getItem('tay_points') || '0'))
    setLevel(parseInt(localStorage.getItem('tay_level') || '1'))
    setSessions(parseInt(localStorage.getItem('tay_sessions') || '0'))
    setHistory(JSON.parse(localStorage.getItem('tay_history') || '[]'))
  }, [])

  const xp = points % 100

  return (
    <div className={styles.wrap}>
      <div className={styles.secHeader}>
        <h1 className={styles.title}>لوحة التحكم</h1>
        <p className={styles.sub}>تتبع تقدمك ونقاطك وسجل جلساتك</p>
      </div>

      <div className={styles.statsGrid}>
        {[
          { icon: '⚡', value: points,   label: 'النقاط الكلية' },
          { icon: '🏆', value: level,    label: 'المستوى'       },
          { icon: '🎯', value: sessions, label: 'الجلسات'       },
          { icon: '📄', value: history.length, label: 'الملفات المولّدة' },
        ].map((s, i) => (
          <div key={i} className={`card ${styles.statCard}`}>
            <div className={styles.statIcon}>{s.icon}</div>
            <div className={styles.statValue}>{s.value}</div>
            <div className={styles.statLabel}>{s.label}</div>
          </div>
        ))}
      </div>

      <div className={`card ${styles.xpCard}`}>
        <div className={styles.xpHeader}>
          <span>تقدم المستوى {level}</span>
          <span>{xp}/100 XP</span>
        </div>
        <div className={styles.progressBar}>
          <div className={styles.progressFill} style={{ width: xp + '%' }} />
        </div>
      </div>

      <div className="card">
        <h3 className={styles.histTitle}>📋 السجل الأخير</h3>
        {history.length === 0 ? (
          <p className={styles.empty}>لا يوجد سجل بعد — ابدأ بتوليد ملخص!</p>
        ) : (
          history.map((h, i) => (
            <div key={i} className={styles.histItem}>
              <div className={styles.histIcon}>{h.icon}</div>
              <div className={styles.histInfo}>
                <div className={styles.histTitle2} dir="rtl">{h.preview}</div>
                <div className={styles.histMeta}>{h.date}</div>
              </div>
              <span className={styles.histBadge}>{h.name}</span>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
