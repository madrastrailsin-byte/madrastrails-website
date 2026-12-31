'use client'

import styles from './MadrasMiniature.module.css'

export default function MadrasMiniature({ onDiscover }: { onDiscover: () => void }) {
  const base = '/images/retro/miniature/'
  return (
    <div className={styles.scene}>
      <svg viewBox="0 0 320 100" aria-hidden="true" className={styles.art}>
        <image href={`${base}ground.png`} x="3" y="94" width="312" height="6" preserveAspectRatio="none" />
        <image href={`${base}lamp.png`} x="2" y="-8" width="52" height="104" preserveAspectRatio="none" />
        <image href={`${base}lamp-head.png`} x="2" y="-8" width="52" height="104" preserveAspectRatio="none" className={styles.dimLamp} />
        <image href={`${base}lamp-head.png`} x="2" y="-8" width="52" height="104" preserveAspectRatio="none" className={styles.litLamp} />

    <svg x="43" y="64" width="18" height="11.3"
      viewBox="0 0 162 102" preserveAspectRatio="none">
      <image href={`${base}pump.png`} width="162" height="230" />
    </svg>
    <svg x="43" y="75.3" width="18" height="10.1"
      viewBox="0 102 162 33" preserveAspectRatio="none">
      <image href={`${base}pump.png`} width="162" height="230" />
    </svg>
    <svg x="43" y="85.4" width="18" height="10.6"
      viewBox="0 135 162 95" preserveAspectRatio="none">
      <image href={`${base}pump.png`} width="162" height="230" />
    </svg>

        <image href={`${base}auto.png`} x="125" y="35" width="82" height="61" />

    <image
      href="/images/retro/ullae-po-retro.png"
      x="229" y="43" width="88" height="39"
      preserveAspectRatio="xMidYMid meet"
    />

    <svg x="210" y="54" width="16" height="12"
      viewBox="0 0 100 60">
      <path
        d="M94 34 Q55 43 10 27 M32 10 L10 27 L29 46"
        fill="none"
        stroke="#edb52b"
        strokeWidth="7"
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{ filter: 'drop-shadow(1px 2px 0 #83190c)' }}
      />
    </svg>

        <g transform="translate(113 37) scale(-.145 .145)">

          <defs>
            <clipPath id="rajiniBodyClip">
              <path d="M0 85 H238 V406 H0 V214 H77 V108 H0 Z" />
            </clipPath>
            <clipPath id="rajiniHeadClip">
              <rect x="0" y="0" width="238" height="94" />
            </clipPath>
          </defs>

          <image href={`${base}character.png`}
            width="238" height="406"
            clipPath="url(#rajiniBodyClip)" />


    <g shapeRendering="crispEdges" stroke="#20190e" strokeWidth="5">
      <path d="M89 101 L66 104 L43 117 L31 129
        L47 146 L77 130 Z" fill="#b58a36" />
      <path d="M43 126 L15 126 L-12 116
        L-30 115 L-46 108 L-50 116
        L-30 127 L-28 139 L-12 144
        L20 145 L45 145 Z" fill="#df9551" />
      <path d="M-45 115 L-27 123 L12 134 L36 134"
        stroke="#f4bc7a" strokeWidth="4" fill="none" />
    </g>
    <g className={styles.rajiniAnimated}>

            <animateTransform
              attributeName="transform"
              type="rotate"
              values="0 110 85;0 110 85;-7 110 85;3 110 85;-5 110 85;0 110 85;0 110 85"
              keyTimes="0;.56;.60;.65;.70;.76;1"
              dur="7s"
              calcMode="discrete"
              repeatCount="indefinite"
            />
            <image href={`${base}character.png`}
              width="238" height="406"
              clipPath="url(#rajiniHeadClip)" />

            <path d="M78 53 L86 49 L96 49 L88 54 Z"
              fill="#fff2b0"
              className={styles.rajiniGlint} />
          </g>

          <g className={styles.rajiniStatic}>
            <image href={`${base}character.png`}
              width="238" height="406"
              clipPath="url(#rajiniHeadClip)" />
          </g>

          {/* Pixel-shaped white trainers, layered over the original character. */}
          <path d="M0 390 H8 V382 H18 V376 H30 V367 H48 V370 H72 V378 H86 V394 H82 V400 H2 V396 H0 Z" fill="#17191c" />
          <path d="M5 389 H12 V383 H24 V377 H38 V372 H49 V375 H72 V382 H80 V391 H75 V395 H6 Z" fill="#f4f1e6" />
          <path d="M7 390 H77 V396 H7 Z M35 379 H53 V383 H35 Z" fill="#aab0b1" />
          <path d="M164 389 H170 V379 H182 V371 H200 V374 H211 V381 H219 V391 H222 V399 H162 V394 Z" fill="#17191c" />
          <path d="M168 389 H176 V380 H187 V376 H199 V379 H209 V386 H215 V393 H168 Z" fill="#f4f1e6" />
          <path d="M168 391 H216 V395 H168 Z M185 382 H200 V386 H185 Z" fill="#aab0b1" />
        </g>
      </svg>
      <button type="button" className={styles.hotspot} onClick={onDiscover} aria-label="Discover Journeys" title="Discover Journeys" />
    </div>
  )
}
