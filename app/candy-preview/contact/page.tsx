import arrowStyles from '../CandyMassHomeArrow.module.css'
import CandyMassHomeArrow from '../CandyMassHomeArrow'
import type { Metadata } from 'next'
import { FaInstagram, FaFacebookF, FaYoutube, FaWhatsapp, FaLinkedinIn, FaPhoneAlt, FaEnvelope, FaMapMarkerAlt } from 'react-icons/fa'
import CandyRoom from '../CandyRoom'
import CandyRoomCallback from '../CandyRoomCallback'
import s from '../CandyRoom.module.css'

export const metadata: Metadata = {
  alternates: {canonical:null},
  description: "Speak with MadrasTrails about your next personalised holiday or travel enquiry.",
  title: "Contact Our Chennai Travel Team",
  robots: { index: false, follow: false }
}

export default async function Contact({searchParams}:{
    searchParams:Promise<{service?:string|string[]}>
  }) {
  const {service}=await searchParams
  const labels:Record<string,string>={
    flight:'Flights',flights:'Flights',
    stay:'Hotel stays',stays:'Hotel stays',
    insurance:'Travel insurance',
    cruises:'Luxury cruises',
    support:'Customer support',
    'customer-support':'Customer support'
  }
  const context=typeof service==='string'&&
    Object.prototype.hasOwnProperty.call(labels,service)
    ?labels[service]:''

  return <>
    <CandyRoom theme="contact" label="Contact us">
    <section className={`${s.hero} ${s.contactDesk}`}>
      <div className={s.contactIntro}>
        <p className={s.eyebrow}>ORU CHINNA CHAT. BIG PLANS.</p>
        <h1>HELLO!<br/><span>VANAKKAM.</span></h1>
        <p>Every great trip starts with a good conversation.</p>
        <div className={s.callbackPanel} data-candy-card="">
          <small>NO PRESSURE.</small>
          <h2>LET’S TALK.</h2>
          {context&&<p className="candy-enquiry-context">
      Let&apos;s help you with {context.toLowerCase()}.
    </p>}
    <CandyRoomCallback context={context}/>
        </div>
      </div>

      <div className={s.contactDetails}>
        <div className={s.contactLinks}>
          <a data-candy-card="" href="tel:+917891876918">
            <FaPhoneAlt/><strong>CALL US</strong>
            <span>+91 78918 76918</span><b></b>
          </a>
          <a data-candy-card="" href={context
      ?`https://wa.me/917891876918?text=${encodeURIComponent(`Hello MadrasTrails! I need help with ${context.toLowerCase()}.`)}`
      :'https://wa.me/917891876918'} target="_blank" rel="noopener noreferrer">
            <FaWhatsapp/><strong>WHATSAPP</strong>
            <span>Drop us a message</span><b></b>
          </a>
          <a data-candy-card="" href="mailto:info@madrastrails.in">
            <FaEnvelope/><strong>EMAIL US</strong>
            <span>info@madrastrails.in</span><b></b>
          </a>
          <a data-candy-card="" href="https://www.google.com/maps/search/?api=1&query=%23362%20Eden%20Avenue%20Mogappair%20Chennai%20600037%20India" target="_blank" rel="noopener noreferrer">
            <FaMapMarkerAlt/><strong>VISIT US</strong>
            <span>#362, Eden Avenue,<br/>Mogappair, Chennai – 600 037</span><b></b>
          </a>
        </div>
        <div className={s.contactSocial}>
          <strong>FOLLOW US</strong>
          <div>
            <a href="https://www.instagram.com/madrastrails/" target="_blank" rel="noopener noreferrer" aria-label="Instagram"><FaInstagram/></a>
            <a href="https://www.facebook.com/MadrasTrails/" target="_blank" rel="noopener noreferrer" aria-label="Facebook"><FaFacebookF/></a>
            <a href="https://www.linkedin.com/company/133444316" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn"><FaLinkedinIn/></a>
            <a href="https://www.youtube.com/@madrastrails" target="_blank" rel="noopener noreferrer" aria-label="YouTube"><FaYoutube/></a>
          </div>
        </div>
      </div>
    </section>
  </CandyRoom>
    <CandyMassHomeArrow className={arrowStyles.contactStandalone}/>
  </>
}
