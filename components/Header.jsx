'use client'
import { useState } from 'react'
import styles from './Header.module.css'

const TABS = [
  { id: 'ai',        label: '🤖 AI Study' },
  { id: 'dashboard', label: '📊 Dashboard' },
  { id: 'courses',   label: '📘 Courses' },
  { id: 'fun',       label: '🎮 Fun Zone' },
]

export default function Header({ activeTab, onTabChange }) {
  return (
    <header className={styles.header}>
      <div className={styles.logo}>
        <div className={styles.logoIcon}>🎓</div>
        <span><em>TAY</em>.AI</span>
      </div>
      <nav className={styles.nav}>
        {TABS.map(t => (
          <button
            key={t.id}
            className={`${styles.tab} ${activeTab === t.id ? styles.active : ''}`}
            onClick={() => onTabChange(t.id)}
          >
            {t.label}
          </button>
        ))}
      </nav>
      <div className={styles.status}>
        <span className={styles.dot} />
        النظام يعمل
      </div>
    </header>
  )
}
