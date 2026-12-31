
import s from './Candy.module.css'

export default function CandyMoodArt({ index }: { index: number }) {
  return (
    <svg className={s.moodMiniArt} viewBox="0 0 140 100"
      aria-hidden="true" strokeLinejoin="round" strokeLinecap="round">

      {index === 0 && <>
        <path d="M5 81L48 9 95 81Z"
          fill="#526B79" stroke="#25454B" strokeWidth="2"/>
        <path d="M48 9L28 43 42 36 49 47 59 33 70 45Z"
          fill="#FFF4DB"/>
        <path d="M48 9L67 81H95Z"
          fill="#304C5A" opacity=".65"/>
        <path d="M5 83L20 51 35 83M25 85L39 59 53 85"
          fill="#2F8357" stroke="#1D593C" strokeWidth="2"/>
        <circle cx="99" cy="66" r="29"
          fill="#C58B28" stroke="#936420" strokeWidth="2"/>
        <circle cx="96" cy="63" r="27"
          fill="#FFD75A" stroke="#FFF1BF" strokeWidth="3"/>
        <circle cx="96" cy="63" r="21"
          fill="#FFF2D8" stroke="#916A29" strokeWidth="2"/>
        <g data-motion="compass">
          <path d="M108 48L101 68 83 79 91 58Z"
            fill="#E74730" stroke="#364E46" strokeWidth="1.6"/>
          <path d="M83 79L91 58 101 68Z" fill="#2A77A7"/>
        </g>
        <circle cx="96" cy="63" r="3" fill="#153F38"/>
        <path d="M96 44v5m0 28v5M77 63h5m28 0h5"
          stroke="#59492F" strokeWidth="2"/>
      </>}

      {index === 1 && <>
        <ellipse cx="72" cy="86" rx="54" ry="8" fill="#E1AF75"/>
        <circle cx="105" cy="26" r="19" fill="#FFD16B"/>
        <path d="M37 84Q47 41 41 17M104 86Q96 52 105 34"
          stroke="#96502D" strokeWidth="9" fill="none"/>
        <path d="M41 18Q13 0 7 25Q26 14 41 18
          Q23 20 17 42Q36 29 41 18Q60 0 76 15
          Q55 15 41 18Q67 19 77 40Q59 30 41 18"
          fill="#31845A" stroke="#236545" strokeWidth="1.5"/>
        <path d="M105 34Q82 12 75 34Q91 27 105 34
          Q120 10 135 26Q118 26 105 34
          Q129 30 135 48Q119 41 105 34"
          fill="#3B995F"/>
        <g data-motion="hammock">
          <path d="M42 46Q73 94 100 49Q75 112 42 46"
            fill="#C73946" stroke="#8C2840" strokeWidth="2"/>
          <path d="M45 51Q74 86 97 54"
            fill="none" stroke="#FFD052" strokeWidth="5"/>
        </g>
        <ellipse cx="100" cy="86" rx="14" ry="10" fill="#91613B"/>
        <path d="M104 77L111 66" stroke="#FFF0D7" strokeWidth="3"/>
        <circle cx="114" cy="80" r="6" fill="#F26186"/>
      </>}

      {index === 2 && <>
        <circle cx="70" cy="37" r="27" fill="#FFEED7"/>
        <path d="M31 19L29 87M109 19L111 87"
          stroke="#9A2C21" strokeWidth="13"/>
        <path d="M35 23L34 84M112 22L113 84"
          stroke="#E84A2A" strokeWidth="6"/>
        <path d="M20 36H120" stroke="#D83D26" strokeWidth="9"/>
        <path d="M8 10Q70 27 132 10L127 24Q70 36 13 24Z"
          fill="#273C42" stroke="#192E35" strokeWidth="2"/>
        <path d="M14 13Q70 28 126 13"
          fill="none" stroke="#82959A" strokeWidth="3"/>
        <path d="M8 85Q27 64 48 65M118 84Q102 64 87 60"
          fill="none" stroke="#654B41" strokeWidth="3"/>
        <g fill="#EF93B5" stroke="#DF709B">
          <circle cx="12" cy="75" r="8"/>
          <circle cx="28" cy="67" r="7"/>
          <circle cx="41" cy="70" r="7"/>
          <circle cx="100" cy="62" r="8"/>
          <circle cx="118" cy="76" r="9"/>
          <circle cx="129" cy="67" r="6"/>
        </g>
        <g data-motion="lantern">
          <path d="M85 36V45M85 69V75"
            stroke="#85452B" strokeWidth="2"/>
          <rect x="78" y="45" width="14" height="24" rx="6"
            fill="#FFD15A" stroke="#B97428" strokeWidth="2"/>
        </g>
      </>}

      {index === 3 && <>
        <ellipse cx="72" cy="89" rx="61" ry="9" fill="#46B9BC"/>
        <path data-motion="water" d="M17 85Q75 72 130 85"
          stroke="#BAF2DF" strokeWidth="3" fill="none"/>
        <path d="M27 42H116V81H27Z"
          fill="#C58B4C" stroke="#865C32" strokeWidth="2"/>
        <path d="M37 45H107V77H37Z" fill="#704C35"/>
        <path d="M37 44Q51 58 43 79H30V44
          M107 44Q94 57 101 79H115V44"
          fill="#FFF0D5" stroke="#D3AA75" strokeWidth="2"/>
        <path d="M16 43L72 5 127 43Z"
          fill="#B88739" stroke="#8B5E28" strokeWidth="2"/>
        <path d="M72 5L35 43M72 5L51 43M72 5V43
          M72 5L90 43M72 5L108 43"
          stroke="#E2B260" strokeWidth="3"/>
        <path d="M16 43H127" stroke="#7B522B" strokeWidth="5"/>
        <rect x="46" y="64" width="51" height="14" rx="4"
          fill="#FFDF99" stroke="#996537" strokeWidth="2"/>
        <rect x="49" y="56" width="20" height="12" rx="4" fill="#FFF2D6"/>
        <rect x="74" y="56" width="20" height="12" rx="4" fill="#FFF2D6"/>
        <path d="M9 76Q3 54 18 53Q28 68 16 80
          M122 76Q116 54 130 56Q141 67 129 80"
          fill="#278258"/>
      </>}

      {index === 4 && <>
        <ellipse cx="70" cy="90" rx="45" ry="7"
          fill="#A75B37" opacity=".25"/>
        <path d="M22 45Q25 88 70 88Q115 88 118 45Z"
          fill="#C4482C" stroke="#8D3B2B" strokeWidth="2"/>
        <ellipse cx="70" cy="45" rx="48" ry="13"
          fill="#FFE6A6" stroke="#A75B37" strokeWidth="2"/>
        <path d="M38 44Q50 25 61 44T84 42T101 44"
          fill="none" stroke="#E6A229" strokeWidth="5"/>
        <path d="M35 55Q70 69 105 55"
          fill="none" stroke="#FFDC9F" strokeWidth="4"/>
        <g data-motion="steam" fill="none"
          stroke="#FFF3D9" strokeWidth="4">
          <path d="M45 29Q35 19 45 8"/>
          <path d="M65 27Q55 16 65 4"/>
          <path d="M85 29Q75 19 85 8"/>
        </g>
        <path d="M82 43L115 6M94 44L127 8"
          stroke="#87542F" strokeWidth="4"/>
      </>}

      {index === 5 && <>
        <circle cx="101" cy="25" r="20" fill="#FFD744"/>
        <ellipse cx="70" cy="91" rx="60" ry="7"
          fill="#54376D" opacity=".2"/>
        <path d="M10 88V39H45V88Z"
          fill="#397A8A" stroke="#173F38" strokeWidth="2"/>
        <path d="M48 88V12H87V88Z"
          fill="#22596C" stroke="#173F38" strokeWidth="2"/>
        <path d="M90 88V31H125V88Z"
          fill="#526B79" stroke="#173F38" strokeWidth="2"/>
        <path d="M67 12V2" stroke="#173F38" strokeWidth="3"/>
        <g data-motion="citylights" fill="#FFD744">
          {[20,33,57,73,100,113].map(x =>
            [46,60,74].map(y =>
              <rect key={`${x}-${y}`} x={x} y={y}
                width="7" height="8" rx="1"/>
            )
          )}
          <rect x="57" y="24" width="7" height="8" rx="1"/>
          <rect x="73" y="24" width="7" height="8" rx="1"/>
        </g>
        <path d="M5 89H132" stroke="#173F38" strokeWidth="3"/>
      </>}

</svg>
  )
}
