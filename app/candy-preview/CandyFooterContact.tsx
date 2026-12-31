'use client'



import candyContactStyles from './Candy.module.css'

import Image from 'next/image'
import Link from 'next/link'
import { FaInstagram, FaFacebookF, FaYoutube, FaWhatsapp, FaLinkedinIn } from 'react-icons/fa'

export default function Footer() {
  return <div className={`${candyContactStyles.candyContactGrid} ${candyContactStyles.footerCompactGrid}`}>
    <Link href="/" className={candyContactStyles.footerInlineLogo}>
      <Image
        src="/images/candy/madrastrails-footer-wax.webp"
        alt="MadrasTrails — Beyond Boundaries"
        width={1600}
        height={526}
        sizes="220px"
      />
    </Link>

<div className={`${candyContactStyles.footerCompactColumn} ${candyContactStyles.footerCompactContact}`}>
<div className={`${candyContactStyles.footerTile} ${candyContactStyles.callTile}`}>
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 3H4a1 1 0 0 0-1 1c0 9.4 7.6 17 17 17a1 1 0 0 0 1-1v-3l-5-2-2 2a13 13 0 0 1-7-7l2-2-2-5Z"/></svg>
  <div><small>CALL US</small><a href="tel:+917891876918">+91 78918 76918</a></div>
</div>
<div className={`${candyContactStyles.footerTile} ${candyContactStyles.emailTile}`}>
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>
  <div><small>EMAIL US</small><a href="mailto:info@madrastrails.in">info@madrastrails.in</a></div>
</div>

</div>
<div className={`${candyContactStyles.footerCompactColumn} ${candyContactStyles.footerCompactMiddle}`}>
<div className={`${candyContactStyles.footerTile} ${candyContactStyles.addressTile}`}>
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 11-8 11S4 16 4 10a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg>
  <div><small>VISIT US</small><address>#362, Eden Avenue, Mogappair, Chennai – 600 037</address></div>
</div>
<div className={candyContactStyles.socialBlock}>
<div >
        <p >FOLLOW US</p>

        <svg width="0" height="0" aria-hidden="true" style={{ position: 'absolute' }}>
          <defs>
            <linearGradient id="mtFooterInstagramGradient" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#feda75" />
              <stop offset="35%" stopColor="#fa7e1e" />
              <stop offset="65%" stopColor="#d62976" />
              <stop offset="100%" stopColor="#4f5bd5" />
            </linearGradient>
          </defs>
        </svg>

        <div >
          <a href="https://www.instagram.com/madrastrails/" target="_blank" rel="noopener noreferrer" aria-label="Instagram" >
            <FaInstagram style={{ fill: 'url(#mtFooterInstagramGradient)' }} />
          </a>
          <a href="https://www.facebook.com/MadrasTrails/" target="_blank" rel="noopener noreferrer" aria-label="Facebook" >
            <FaFacebookF color="#1877f2" />
          </a>
          <a
  href="https://www.linkedin.com/company/133444316"
  target="_blank"
  rel="noopener noreferrer"
  aria-label="LinkedIn"

>
  <FaLinkedinIn color="#0A66C2" />
</a>
          <a href="https://www.youtube.com/@madrastrails" target="_blank" rel="noopener noreferrer" aria-label="YouTube" >
            <FaYoutube color="#ff0033" />
          </a>
          <a href="https://wa.me/917891876918" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" >
            <FaWhatsapp color="#00c853" />
          </a>
        </div>
        <div  aria-label="Policies">



        </div>
      </div>
</div>

</div>

</div>
}
