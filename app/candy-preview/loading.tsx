import s from './CandyLoading.module.css'

export default function Loading() {
  return (
    <div className={s.screen} role="status">
      <span className={s.brand}>
        MADRASTRAILS / 044
      </span>

      <div className={s.headline} aria-hidden="true">
        <strong>READY.</strong>
        <strong>SET.</strong>
        <em>GO!</em>
      </div>

      <div className={s.track} aria-hidden="true">
        <i />
      </div>

      <p>Getting your adventure ready</p>
    </div>
  )
}
