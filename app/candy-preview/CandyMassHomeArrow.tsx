import Link from 'next/link'
import styles from './CandyMassHomeArrow.module.css'

export default function CandyMassHomeArrow({className = '', href = '/'}: {className?: string; href?: string}) {
  return (
    <Link data-candy-return="true" href={href} className={`${className} ${styles.arrow}`} aria-label="Go back" title="Go back">
      <svg className={styles.art} viewBox="0 0 64 48" aria-hidden="true" focusable="false">
        <path d="M6 23L30 3V13H57V34H30V44Z" fill="#54232F" stroke="#54232F" strokeWidth="1.5" strokeLinejoin="round" transform="translate(3 2)"/>
        <path d="M6 23L30 3V13H57V34H30V44Z" fill="#FFD744" stroke="#54232F" strokeWidth="1.5" strokeLinejoin="round"/>
      </svg>
    </Link>
  )
}
