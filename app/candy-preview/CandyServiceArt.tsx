
import s from './Candy.module.css'

export default function CandyServiceArt({kind}: {kind: string}) {
    const g = (name: string) => `url(#service-${kind}-${name})`

    return (
      <svg className={s.serviceCollectible}
        viewBox="0 0 140 100" aria-hidden="true"
        strokeLinejoin="round" strokeLinecap="round">

        <defs>
          <linearGradient id={`service-${kind}-cream`} x2=".6" y2="1">
            <stop stopColor="#FFF9E7"/>
            <stop offset="1" stopColor="#D7B67E"/>
          </linearGradient>
          <linearGradient id={`service-${kind}-teal`} x2=".8" y2="1">
            <stop stopColor="#48B4A4"/>
            <stop offset=".5" stopColor="#197F75"/>
            <stop offset="1" stopColor="#10483F"/>
          </linearGradient>
          <linearGradient id={`service-${kind}-gold`} x2=".8" y2="1">
            <stop stopColor="#FFF185"/>
            <stop offset=".6" stopColor="#F1B331"/>
            <stop offset="1" stopColor="#BC7924"/>
          </linearGradient>
          <linearGradient id={`service-${kind}-red`} x2=".6" y2="1">
            <stop stopColor="#F76B59"/>
            <stop offset="1" stopColor="#B52F25"/>
          </linearGradient>
        </defs>

        {kind === 'flight' && <>
          <ellipse cx="70" cy="88" rx="48" ry="7"
            fill="#AD8836" opacity=".23"/>
          <g transform="translate(3 3) rotate(-22 70 50) scale(.94)"
            stroke="#65533D" strokeWidth="1.5">
            <path d="M14 43L3 18 16 16 40 42Z" fill={g('cream')}/>
            <path d="M58 42L43 4 61 4 97 43" fill={g('cream')}/>
            <path d="M13 41H100Q132 41 135 52Q129 65 100 65H21Q4 60 13 41Z"
              fill={g('cream')}/>
            <path d="M15 55H129L119 61H23Z" fill="#197E76" stroke="none"/>
            <path d="M58 58L44 91H64L99 58Z" fill={g('cream')}/>
            <path d="M44 91H64L70 84H47Z" fill="#D94731" stroke="none"/>
            <path d="M43 4H61L67 11H46Z" fill="#D94731" stroke="none"/>
            <path d="M111 44L121 46 125 51H111Z" fill="#17474B"/>
            <g fill="#236E76" stroke="none">
              {[34,48,62,76].map(x =>
                <rect key={x} x={x} y="47" width="9" height="6" rx="2"/>
              )}
            </g>
          </g>
        </>}

        {kind === 'stay' && <>
          <ellipse cx="70" cy="90" rx="52" ry="7"
            fill="#396976" opacity=".2"/>
          <path d="M39 18L98 18 117 31 117 88 98 92 39 83Z"
            fill="#C6AA7E" stroke="#6F6853" strokeWidth="1.5"/>
          <rect x="31" y="21" width="69" height="69" rx="4"
            fill={g('cream')} stroke="#927B57"/>
          <path d="M26 22L63 5 108 22Z"
            fill={g('teal')} stroke="#15483F" strokeWidth="2"/>
          <g fill="#447D83" stroke="#FFF7DB" strokeWidth="2">
            {[40,75].map(x => [32,57].map(y =>
              <rect key={`${x}-${y}`} x={x} y={y}
                width="16" height="18" rx="2"/>
            ))}
          </g>
          <rect x="59" y="65" width="13" height="24" rx="2"
            fill="#815E42"/>
          <path d="M24 90V69M20 69L24 56 29 69Z"
            stroke="#245E49" fill="#3E9262" strokeWidth="5"/>
          <circle cx="110" cy="17" r="13"
            fill={g('gold')} stroke="#B77E2B"/>
          <path d="M110 9L112 14 118 15 114 19 115 25
            110 22 105 25 106 19 102 15 108 14Z"
            fill="#FFF6DB"/>
        </>}

        {kind === 'sun' && <>
          <ellipse cx="71" cy="91" rx="44" ry="6"
            fill="#73392E" opacity=".2"/>
          <g transform="rotate(-12 69 51)"
            stroke="#17483E" strokeWidth="2">
            <rect x="54" y="4" width="29" height="23" rx="6"
              fill={g('gold')}/>
            <rect x="60" y="9" width="17" height="14" rx="3"
              fill="#F5B4C5"/>
            <rect x="32" y="21" width="77" height="70" rx="12"
              fill={g('teal')}/>
            <path d="M46 25V87M95 25V87"
              stroke="#E2AD5B" strokeWidth="8"/>
            <rect x="52" y="33" width="31" height="24" rx="3"
              fill="#FFF2D8" transform="rotate(10 66 45)"/>
            <path d="M57 49L65 39 78 50Z"
              fill="#489C75" stroke="none"/>
            <circle cx="77" cy="72" r="11" fill={g('gold')}/>
            <path d="M70 72H84M77 65V79" stroke="#FFF4D6"/>
          </g>
          <g transform="rotate(13 109 70)">
            <rect x="93" y="53" width="35" height="29" rx="5"
              fill={g('red')} stroke="#7E342B" strokeWidth="2"/>
            <circle cx="111" cy="67" r="8"
              fill="#213F3E" stroke="#FFF0D5" strokeWidth="3"/>
            <path d="M101 53V48H114V53" fill={g('gold')}/>
          </g>
        </>}

        {kind === 'passport' && <>
          <ellipse cx="72" cy="92" rx="43" ry="6"
            fill="#557B31" opacity=".2"/>
          <g transform="rotate(13 94 49)">
            <rect x="70" y="12" width="37" height="73" rx="3"
              fill="#FFF4DA" stroke="#BB9D69"/>
            <path d="M76 26H101M76 34H101M76 63H101M76 70H101"
              stroke="#4E8B8C" strokeWidth="2"/>
            <circle cx="88" cy="49" r="11" fill="none"
              stroke="#C63E30" strokeWidth="2" strokeDasharray="3 2"/>
          </g>
          <g transform="rotate(-10 56 52)">
            <rect x="29" y="12" width="59" height="80" rx="5"
              fill={g('teal')} stroke="#163F37" strokeWidth="2"/>
            <path d="M36 17V87" stroke="#6EAA94" strokeWidth="1.5"/>
            <text x="60" y="33" textAnchor="middle" fontSize="8"
              fontWeight="bold" fill="#F5CC6B">PASSPORT</text>
            <g stroke="#F5CC6B" fill="none" strokeWidth="1.7">
              <circle cx="60" cy="52" r="13"/>
              <ellipse cx="60" cy="52" rx="6" ry="13"/>
              <path d="M47 52H73M50 45H70M50 59H70"/>
            </g>
            <path d="M52 77H68V69H52Z" fill="none" stroke="#F5CC6B"/>
          </g>
        </>}

        {kind === 'shield' && <>
          <ellipse cx="70" cy="90" rx="42" ry="6"
            fill="#715B90" opacity=".2"/>
          <path d="M70 7Q91 20 115 20V49Q111 79 70 94
            Q29 79 25 49V20Q49 20 70 7Z"
            fill="#B18E4A" stroke="#896E38" strokeWidth="2"/>
          <path d="M67 4Q88 18 112 18V47Q108 76 67 90
            Q26 76 22 47V18Q46 18 67 4Z"
            fill={g('gold')} stroke="#FFF3C7" strokeWidth="2"/>
          <path d="M67 14Q83 24 101 25V47Q97 67 67 79
            Q37 67 33 47V25Q51 24 67 14Z"
            fill={g('teal')} stroke="#A68A42" strokeWidth="2"/>
          <path d="M49 47L61 59 85 35"
            fill="none" stroke="#FFF4DB" strokeWidth="9"/>
          <path d="M118 3L122 11 130 15 122 19 118 27
            114 19 106 15 114 11Z" fill="#FFF1D0"/>
        </>}

        {kind === 'money' && <>
          <ellipse cx="73" cy="89" rx="49" ry="6"
            fill="#A36633" opacity=".22"/>
          <g transform="rotate(-15 62 42)">
            <rect x="15" y="17" width="95" height="47" rx="5"
              fill="#76AD74" stroke="#326848" strokeWidth="2"/>
            <rect x="21" y="23" width="83" height="35" rx="3"
              fill="none" stroke="#D4E6B0" strokeWidth="2"/>
            <circle cx="62" cy="41" r="15" fill="#D4E6B0"/>
            <text x="62" y="48" textAnchor="middle"
              fill="#326848" fontSize="22" fontWeight="bold">$</text>
          </g>
          <circle cx="99" cy="68" r="26"
            fill="#BC7C29" stroke="#8F622A"/>
          <circle cx="96" cy="64" r="26"
            fill={g('gold')} stroke="#FFF0C1" strokeWidth="2"/>
          <circle cx="96" cy="64" r="20"
            fill="none" stroke="#B28338" strokeWidth="2"/>
          <text x="96" y="75" textAnchor="middle"
            fill="#97652A" fontSize="31" fontWeight="bold">₹</text>
          <path d="M18 74H55L47 66M55 74L47 82"
            stroke="#153F3C" strokeWidth="4" fill="none"/>
        </>}
      </svg>
    )
}
