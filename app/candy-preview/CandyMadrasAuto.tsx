
import s from './CandyMadrasAuto.module.css'

export default function CandyMadrasAuto() {
    return (
      <div className={s.scene}>
        <div className={s.stage}>

          <div className={s.trail} aria-hidden="true">
            <svg viewBox="0 0 400 100">
              <path d="M10 85C85 5 150 100 220 45S320 10 370 20"
                fill="none" stroke="#FFD744"
                strokeWidth="2" strokeDasharray="5 8"/>
              <path d="M350 8L389 18L358 42L365 23Z"
                fill="#FFD744"/>
            </svg>
          </div>

          <img className={s.work}
            loading="lazy" decoding="async"
            src="/images/candy/omr-work.webp"
            alt="Exhausted office employee"/>

          <img className={s.holiday}
            loading="lazy" decoding="async"
            src="/images/candy/omr-holiday.webp"
            alt="The same employee excited about his holiday"/>


<div className={s.clock} aria-hidden="true">
    <img className={s.clockBody}
        loading="lazy" decoding="async"
        src="/images/candy/omr-clock-body.webp" alt=""/>
    <img className={s.realClockHand}
        loading="lazy" decoding="async"
        src="/images/candy/omr-clock-hand.webp" alt=""/>
</div>

        </div>

        <div className={s.labels}>
          <span>9 AM · WORK MODE</span>
          <strong>4 AM · HOLIDAY MODE</strong>
        </div>
      </div>
    )
}
