'use client'
import { useState } from 'react'
import styles from './MusicWidget.module.css'

export default function MusicWidget() {
  const [playing, setPlaying] = useState(false)

  const toggle = () => {
    const audio = document.getElementById('bg-audio')
    if (!audio) return
    playing ? audio.pause() : audio.play().catch(() => {})
    setPlaying(!playing)
  }

  return (
    <div className={styles.widget}>
      <div className={styles.info}>
        <strong>Study Beats</strong>
        <span>Lofi Chill Mix</span>
      </div>
      <button className={styles.btn} onClick={toggle} aria-label="toggle music">
        {playing ? '⏸' : '▶'}
      </button>
      <audio id="bg-audio" src="https://cdn.pixabay.com/audio/2022/05/27/audio_1808fbf07a.mp3" loop preload="none" />
    </div>
  )
}
