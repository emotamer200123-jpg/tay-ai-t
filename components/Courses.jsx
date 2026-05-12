'use client'
import styles from './Courses.module.css'

const COURSES = [
  { logo: 'م', bg: 'linear-gradient(135deg,#3b82f6,#1d4ed8)', name: 'معارف',            desc: 'محتوى تعليمي عربي مجاني في العلوم والرياضيات والإنسانيات',               url: 'https://www.maaref.com/' },
  { logo: 'E', bg: 'linear-gradient(135deg,#10b981,#065f46)', name: 'إدراك',             desc: 'منصة MOOC عربية رائدة تقدم مئات الكورسات المجانية المعتمدة',             url: 'https://www.edraak.org/' },
  { logo: 'C', bg: 'linear-gradient(135deg,#6366f1,#4338ca)', name: 'Coursera',          desc: 'كورسات عالمية من أفضل الجامعات — يمكن مراجعة معظمها مجانًا',             url: 'https://www.coursera.org/courses?query=free' },
  { logo: 'K', bg: 'linear-gradient(135deg,#f59e0b,#d97706)', name: 'Khan Academy',      desc: 'تعلم مجاني شامل في الرياضيات والعلوم والبرمجة وأكثر بالعربية',           url: 'https://ar.khanacademy.org/' },
  { logo: 'Y', bg: 'linear-gradient(135deg,#ef4444,#b91c1c)', name: 'YouTube EDU',       desc: 'مئات الآلاف من الدروس التعليمية المجانية بالعربية والإنجليزية',           url: 'https://www.youtube.com/education' },
  { logo: 'M', bg: 'linear-gradient(135deg,#8b5cf6,#6d28d9)', name: 'MIT OpenCourseWare',desc: 'مواد أكاديمية مجانية من معهد MIT في جميع التخصصات',                       url: 'https://ocw.mit.edu/' },
]

export default function Courses() {
  return (
    <div className={styles.wrap}>
      <div className={styles.secHeader}>
        <h1 className={styles.title}>مكتبة الكورسات</h1>
        <p className={styles.sub}>أفضل منصات التعلم المجاني للطلاب العرب</p>
      </div>
      <div className={styles.grid}>
        {COURSES.map((c, i) => (
          <div key={i} className={`card ${styles.card}`}>
            <div className={styles.logo} style={{ background: c.bg }}>{c.logo}</div>
            <h3 className={styles.name}>{c.name}</h3>
            <p className={styles.desc}>{c.desc}</p>
            <a href={c.url} target="_blank" rel="noreferrer" className={styles.link}>استكشف الآن ←</a>
          </div>
        ))}
      </div>
    </div>
  )
}
