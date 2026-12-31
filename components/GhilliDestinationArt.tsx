export default function GhilliDestinationArt({ name }: { name: string }) {
  const sea = name === 'Maldives'
  const island = name === 'Sri Lanka'

  return (
    <svg viewBox="0 0 320 150"
      shapeRendering="crispEdges"
      aria-hidden="true"
      style={{ display: 'block', width: '100%', height: '100%' }}>

      <rect width="320" height="150" fill="#274951" />
      <rect y="26" width="320" height="44" fill="#517c80" />
      <rect y="70" width="320" height="80" fill="#d4a461" />

      <circle cx="248" cy="37" r="23" fill="#f1c46e" />

      {[18, 105, 190].map((x, i) => (
        <g key={x} fill="#b7b5a0">
          <rect x={x} y={18 + i * 8} width="48" height="5" />
          <rect x={x + 9} y={13 + i * 8} width="28" height="5" />
        </g>
      ))}

      {sea ? (
        <>
          <rect y="74" width="320" height="76" fill="#267b80" />
          <rect y="98" width="320" height="52" fill="#399f9e" />
          {Array.from({ length: 45 }, (_, i) => (
            <rect key={i}
              x={(i * 53) % 310}
              y={80 + (i * 17) % 66}
              width={9 + i % 15} height="2"
              fill={i % 2 ? '#82c6b5' : '#226870'} />
          ))}
          {[35, 112, 189].map(x => (
            <g key={x}>
              <rect x={x + 7} y="99" width="4" height="22" fill="#714a33" />
              <rect x={x + 39} y="99" width="4" height="22" fill="#714a33" />
              <rect x={x} y="77" width="51" height="26" fill="#e2b77d" />
              <path d={`M${x-8} 77l33-25 34 25z`} fill="#774b36" />
              <path d={`M${x-3} 74l28-22 29 22z`} fill="#ad7950" />
              <rect x={x+18} y="84" width="15" height="19" fill="#315759" />
            </g>
          ))}
          <path d="M0 121H240V130H0Z" fill="#b78b58" />
        </>
      ) : island ? (
        <>
          <path d="M0 97L47 50 95 92 164 42 230 84 290 49 320 88V150H0Z" fill="#365d58"/>
          <path d="M0 112L77 89 133 101 211 79 320 101V150H0Z" fill="#547d48"/>
          <path d="M92 111L103 48 113 34 172 30 184 43 194 111Z" fill="#9b6540"/>
          <path d="M113 34L172 30 174 43 105 48Z" fill="#6f7743"/>
          {[112, 132, 152, 172].map(x => (
            <rect key={x} x={x} y="52" width="5" height="53" fill="#bf9360"/>
          ))}
          {Array.from({length: 36}, (_, i) => (
            <rect key={i} x={(i*49)%320}
              y={116+(i*13)%34} width="16" height="5"
              fill={i%2 ? '#76934b' : '#31553e'}/>
          ))}
        </>
      ) : (
        <>
          <rect y="99" width="320" height="51" fill="#3d9693"/>
          <path d="M0 107L13 48 29 28 53 25 71 46 82 107Z" fill="#526344"/>
          <path d="M241 105L249 39 266 16 287 20 309 52 320 105Z" fill="#526344"/>
          <path d="M14 54L29 28 53 25 64 44 37 36Z" fill="#819654"/>
          <path d="M249 39L266 16 287 20 299 40 273 29Z" fill="#819654"/>
          {Array.from({length: 32}, (_,i) => (
            <rect key={i} x={(i*43)%310}
              y={108+(i*11)%40} width="18" height="2"
              fill="#86c5b3"/>
          ))}
          <path d="M103 123H205L190 136H119Z" fill="#9b5334"/>
          <path d="M125 122L139 93H179L194 122Z" fill="#e2b778"/>
          <path d="M135 94H183L175 86H143Z" fill="#aa5037"/>
          <path d="M203 124L246 113V117L205 130Z" fill="#b47a47"/>
        </>
      )}
    </svg>
  )
}
