import type { HolidaySlug } from './holidayCollections'
import s from './HolidayJournal.module.css'

const ink = '#364941', coral = '#be5940', ochre = '#e4a847', cream = '#fff1cd'
const angles = (n: number) => Array.from({length:n}, (_,i) => i*360/n)

function Sun({x,y,r}: {x:number;y:number;r:number}) {
  return <g transform={`translate(${x} ${y})`} stroke="#d0863b">
    {angles(32).map(a => <path key={a} transform={`rotate(${a})`} d={`M0 ${r+2}v${a%45 ? 4 : 8}`} strokeWidth=".8"/>)}
    <circle r={r} fill={ochre}/>
  </g>
}

function Cloud({x,y,k=1}: {x:number;y:number;k?:number}) {
  return <g transform={`translate(${x} ${y}) scale(${k})`}>
    <path fill="#fff9e6" stroke="#987454" strokeWidth=".9" d="M-31 0q1-6 10-6 1-8 10-6C-8-28 12-27 14-12q9-2 10 6 8 0 10 6Z"/>
    <path d="M-25 3h36m4 0h6m-31 3H1m-18-14q2-3 7-2m3-2q1-7 9-8" stroke="#b28b65" strokeWidth=".85"/>
  </g>
}

function Balloon() {
  return <g stroke="#743d2b" strokeWidth="1.25">
    <path d="M-10 40l5 20h10l5-20M-4 40l2 20m6-20L2 60"/>
    <path d="M-9 43C-14 31-42 12-42-14a42 38 0 0 1 84 0c0 26-28 45-33 57Z" fill={coral}/>
    <path fill={cream} d="M0-52C-41-50-38-2-7 43H7C38-2 41-50 0-52Z"/>
    <path fill="#d07940" d="M0-52C-24-50-18 8-4 43H4C18 8 24-50 0-52Z"/>
    <path d="M0-51V42M-41-9Q0 6 41-9M-40-5Q0 10 40-5" strokeWidth=".9"/>
    <path fill={ochre} d="M-41-8Q-26 8-15-2Q0 15 15-2Q26 8 41-8Q28 15 15 2Q0 21-15 2Q-28 15-41-8Z"/>
    <path fill={ink} d="M-13 36q13 3 26 0l-4 9H-9Z"/>
    <path fill="#b57c44" d="M-8 57H8L6 68H-6Z"/>
    <path d="M-7 60H7m-12 4h10M-32-30q6-11 14-13" stroke={cream}/>
  </g>
}

function Passport() {
  return <>
    <g transform="rotate(16 140 100)">
      <rect x="102" y="22" width="74" height="133" rx="5" fill="#f7e8be"/>
      <path d="M103 43V26q0-4 5-4h62q5 0 5 4v17Z" fill={coral}/>
      <text x="139" y="36" textAnchor="middle" fill="#fff8dd" stroke="none" fontFamily="monospace" fontSize="8" letterSpacing=".8">BOARDING</text>
      <path d="M108 51h39m6 0h15m-50 19h49m-60 9h61m-50 7h25m6 0h19" strokeWidth=".9"/>
      <text x="130" y="65" stroke="none" fill={ink} fontSize="11" fontFamily="monospace">MAA  12A</text>
      <path d="M102 94h74" strokeDasharray="3 3"/>
      {Array.from({length:21},(_,i)=><path key={i} d={`M${110+i*2.8} 102v21`} strokeWidth={i%3?1:2.4}/>)}
    </g>
    <g transform="rotate(-14 89 100)">
      <rect x="43" y="37" width="92" height="122" rx="7" fill="#976342"/>
      <rect x="40" y="34" width="92" height="122" rx="7" fill="#245956"/>
      <rect x="46" y="40" width="80" height="110" rx="4" stroke="#dda85d"/>
      <g stroke="#efd18c" strokeWidth="1.2">
        <rect x="50" y="44" width="72" height="102" rx="2" strokeDasharray="1 3"/>
        <circle cx="86" cy="98" r="24"/><ellipse cx="86" cy="98" rx="12" ry="24"/>
        <path d="M62 98h48M86 74v48M66 85q20 9 40 0M66 111q20-9 40 0M74 68h24M78 132h16v6H78Z"/>
        <circle cx="86" cy="135" r="3" fill="#245956"/>
        <text x="86" y="61" textAnchor="middle" fontSize="11" letterSpacing="1" fill="#efd18c" stroke="none" fontFamily="Georgia">PASSPORT</text>
      </g>
    </g>
    <path stroke={coral} strokeDasharray="3 4" d="M142 146C198 163 202 111 176 119S185 153 201 106Q214 78 184 58"/>
    <g className={s.plane}>
      <path d="M134 33l65-21-29 52-9-19-10 7-1-13Z" fill="#fffbeb"/>
      <path d="M150 39l49-27-38 33-10 7Z" fill="#86a9a1"/>
      <path d="M161 45l9 19-1-26 30-26Z" fill={ochre}/>
    </g>
  </>
}

function Peaks() {
  return <>
    <path fill="#a1c9c5" d="M27 119C22 4 170-23 190 99L169 145H46Z"/>
    <Sun x={85} y={56} r={18}/>
    <Cloud x={55} y={74} k={.65}/>
    <path fill="#6f9691" d="M15 133L67 72l19 12 34-48 21 28 10-5 53 69-32 13H38Z"/>
    <path fill="#345e61" d="M120 36L98 110l27 7 13-21 23 29 43 3-53-69-10 5Z"/>
    <path fill={cream} d="M120 36L87 84l17-11-1 12 16-25 14 23-1-13 16 13-7-19ZM67 72L44 99l20-11 8 10 1-11 13-3ZM151 59l-10 5 23 23-2-10Z"/>
    <path d="M78 105l19-18m-10 17 11-11m26-19 6 16m-8-8 6 17m24-10 15 21m-11-9 10 15" stroke={cream} strokeWidth="1"/>
    <path fill="#87a175" d="M15 122Q57 92 107 117Q165 139 200 117l-10 24-78 24-81-18Z"/>
    <path fill="#527861" d="M33 144Q90 147 130 119t72 4l-19 28-73 15Z"/>
    <path fill="#f9d58d" d="M107 117Q78 124 110 130T99 144Q78 147 82 160l28 6Q90 153 125 145T114 128Q88 124 107 117Z"/>
    {[[29,145,1.2],[47,147,.86],[60,139,.53],[180,150,1.12],[194,135,.84],[163,144,.65]].map(([x,y,k])=><g key={x} transform={`translate(${x} ${y}) scale(${k})`}>
      <path fill="#254f46" d="M0-62l-10 23h5l-10 17h8l-11 17h36L8-22h7L5-39h5Z"/>
      <path stroke="#b0b78a" d="M0-43v38m-7-4 7-6 7 5m-12-14 5-5 5 4"/>
    </g>)}
    <g className={s.float}><g transform="translate(170 34) scale(.45)"><Balloon/></g></g>
  </>
}

function Firework({x,y,color}:{x:number;y:number;color:string}) {
  return <g transform={`translate(${x} ${y})`} stroke={color}>
    <g className={s.spark}>
      {angles(14).map((a,i)=><g key={a} transform={`rotate(${a})`}>
        <path d={i%2?'M0 7v9':'M0 9v15'} strokeWidth="2"/>
        <circle cy={i%2?21:29} r="1.2" fill={color}/>
      </g>)}
    </g>
  </g>
}

function Lantern({x,y,k,paint}:{x:number;y:number;k:number;paint:string}) {
  return <g transform={`translate(${x} ${y}) scale(${k})`} stroke="#723f2c">
    <g className={s.swing}>
      <path d="M0 0v16M0 82v22m-4 0 4-16 4 16" strokeWidth="2"/>
      <path fill={ochre} d="M-12 14h24v10h-24ZM-12 76h24v9h-24Z"/>
      <path fill={paint} d="M-12 20Q-46 27-32 63Q-25 78-12 79h24Q46 68 32 35Q26 23 12 20Z"/>
      <ellipse cy="49.5" rx="21" ry="30" stroke="#fbd28a"/>
      <ellipse cy="49.5" rx="10" ry="30" fill="#ffd687" opacity=".55"/>
      <path d="M-29 31q29-8 58 0M-29 68q29 8 58 0M-34 44q34-6 68 0M-34 56q34 6 68 0" stroke="#913f2e" strokeWidth=".85"/>
      <path fill="#ffe6a3" d="M0 33Q3 46 13 49Q2 52 0 66Q-2 52-13 49Q-3 46 0 33Z"/>
      <circle cy="91" r="3" fill={ochre}/>
      <path fill={coral} d="M-2 95h4l4 16H-6Z"/>
    </g>
  </g>
}

function Festival() {
  return <>
    <path d="M24 75Q100-25 202 55L184 128Q113 160 36 121Z" fill="#345966"/>
    <Firework x={69} y={44} color="#f4b443"/><Firework x={157} y={36} color="#ed9462"/>
    <path d="M14 34Q96 91 207 39" strokeWidth="2.2"/>
    <Lantern x={47} y={52} k={.72} paint="#e09c33"/>
    <Lantern x={174} y={52} k={.79} paint="#ce7049"/>
    <Lantern x={110} y={60} k={.97} paint="#b83f2c"/>
    {[[20,59],[75,128],[152,141],[199,116],[116,33],[87,16]].map(([x,y])=><path key={x} transform={`translate(${x} ${y})`} fill={ochre} stroke="#ae632c" d="M0-7L2-2 6 0 2 2 0 7-2 2-6 0-2-2Z"/>)}
  </>
}

function Sky() {
  return <>
    <path d="M33 114C12 33 87 8 133 23Q196 36 188 118L155 149H59Z" fill="#92b9c2"/>
    <Sun x={158} y={63} r={21}/>
    <path fill="#f3c08b" d="M31 118l37-32 9 8 17-9 28 21 39-18 31 32-19 23H44Z"/>
    <path fill="#b46c52" d="M29 123l35-18 34 16 35-19 47 15 9 15-26 16-49 14-63-9Z"/>
    {[[54,149,40],[70,154,55],[85,154,30],[147,149,45],[166,148,56],[183,136,29]].map(([x,y,h])=>
      <g key={x} transform={`translate(${x} ${y}) scale(1 ${h/50})`}>
        <path fill="#e9ae79" d="M-15 0L-5-32l-3-4 8-14 9 14-4 4L16 0Z"/>
        <path d="M0-50l9 14-4 4L16 0H4L0-32l-8-4H5Z" fill="#99564a"/>
        <path d="M-5-21v4M-6-11v5" strokeWidth="2.5"/>
      </g>)}
    <path d="M25 137q27-10 63 7t104-12l-14 19-70 14-64-9Z" fill="#6d8875"/>
    <path d="M43 150q39-2 59 10m28-3 41-10" stroke={cream}/>
    <g className={s.drift}><Cloud x={51} y={69} k={.92}/><Cloud x={179} y={91} k={.6}/></g>
    <g className={s.rise}><g transform="translate(108 69) scale(1.04)"><Balloon/></g></g>
    <path d="M37 41q6-2 9 4 2-8 10-9M51 51q5-1 7 2 2-5 7-6"/>
  </>
}

function Bloom({x,y,k=1}:{x:number;y:number;k?:number}) {
  return <g transform={`translate(${x} ${y}) scale(${k})`} stroke="#a14f46">
    <g className={s.bloom}>
      {angles(5).map(a=><g key={a} transform={`rotate(${a})`}>
        <path fill="#efa799" d="M0 0C-21-9-11-26 0-19C10-27 20-9 0 0Z"/>
        <path d="M0-2L-4-12M0-2l4-12" strokeWidth="1"/>
      </g>)}
      <circle r="5" fill={ochre}/>
    </g>
  </g>
}

function Seasons() {
  return <>
    <path d="M33 103Q39 21 124 24Q176 30 188 101L168 140Q94 176 35 125Z" fill="#adcccb"/>
    <Sun x={128} y={54} r={17}/>
    <path d="M29 128Q86 88 97 63h20q20 35 68 60l-45 16H65Z" fill="#547e87"/>
    <path fill="#fff4d8" d="M64 101Q88 81 97 63h20l25 31-17-6 6 13-21-20-7 13-3-8-18 18 4-12Z"/>
    <path fill="#b38044" d="M27 112q42-5 82 16 49-25 80-14l-12 29-65 18-64-14Z"/>
    <path fill="#4c786e" d="M29 133q43-15 76-3t84-7l-19 24-59 14-58-7Z"/>
    <path d="M73 136h40m9 4h34m-70 4h19m1 5h29" stroke={cream}/>
    <path d="M80 155Q36 115 49 38M49 93l-28-22m36 44 18-31M47 61l27-29" stroke="#70452e" strokeWidth="5"/>
    {[[49,50,1],[76,34,.7],[24,69,.72],[73,80,.64],[35,106,.82],[60,125,.5]].map(([x,y,k])=><Bloom key={x} x={x} y={y} k={k}/>)}
    {[[165,41,.9],[193,77,.6],[109,23,.54]].map(([x,y,k])=>
      <g key={x} transform={`translate(${x} ${y}) scale(${k})`} stroke="#427785" strokeWidth="3.6">
        <g className={s.flurry}>{angles(6).map(a=><path key={a} transform={`rotate(${a})`} d="M0 0v-22M-6-17l6 6 6-6"/>)}</g>
      </g>)}
    {[[171,106,1.12],[137,133,.76],[182,144,.62]].map(([x,y,k],i)=>
      <g key={x} transform={`translate(${x} ${y}) scale(${k}) rotate(${i*48+31})`}>
        <g className={s.leaf} stroke="#88412c">
          <path fill={i===1?ochre:coral} d="M0 16l-16 5 4-8-15-8 6-3-1-11 13 6-3-17 7 5 5-14 6 14 7-4-4 16 14-7-2 12 6 3-15 8 4 8Z"/>
          <path d="M0-17v46M-15 2L0 13 16 1" stroke={cream}/>
        </g>
      </g>)}
  </>
}

function Pack() {
  return <>
    <path d="M48 81Q21 117 56 151M161 76q41 28 2 76M87 43q-5-51 41-14" stroke="#754128" strokeWidth="10"/>
    <g className={s.roll}>
      <g transform="rotate(-9 108 44)">
        <rect x="41" y="24" width="134" height="34" rx="16" fill="#c36940"/>
        <path d="M63 30h87M63 36h87M63 42h85" stroke="#f6c785"/>
        <ellipse cx="55" cy="41" rx="14" ry="17" fill="#df9157"/>
        <path d="M52 55C35 49 46 20 59 29S66 56 55 50 53 29 59 40l-4 3"/>
        <path d="M76 23h10v36H76ZM139 23h10v36h-10Z" fill={ink}/>
      </g>
    </g>
    <g className={s.bottle}>
      <g transform="rotate(19 178 107)">
        <rect x="169" y="54" width="17" height="15" rx="3" fill="#a25d36"/>
        <rect x="163" y="65" width="29" height="65" rx="12" fill="#8cbcb8"/>
        <path d="M166 87h23m-23 6h23m-23 6h23M170 79l3-6" stroke={cream} strokeWidth="3"/>
      </g>
    </g>
    <path d="M58 63Q47 87 47 139Q56 167 117 164l47-8q13-61-9-99Z" fill="#b36a34"/>
    <path d="M141 115l49-13-8 37-24 13Z" fill="#346861"/>
    <path d="M51 143Q49 80 64 59h87q16 8 8 89Q91 168 51 143Z" fill="#e5ad51"/>
    <path d="M51 82Q48 49 69 46l72-5q21-1 24 38-52 36-114 3Z" fill="#388078"/>
    <path d="M58 79q53 27 100-3M61 60l88-8M70 145l72 1" stroke={cream} strokeDasharray="3 3"/>
    <path fill="#f5dc9b" d="M93 61l16-7 16 6-2 15-14 8-14-8Z"/>
    <path d="M98 72l8-11 6 7 4-4 5 8Z" fill="#58847b"/>
    {[69,139].map(x=><g key={x} transform={`translate(${x} 0)`}>
      <path fill="#914d2e" d="M-5 48H6v57l-6 7-5-7Z"/>
      <rect x="-8" y="81" width="17" height="12" rx="2" stroke="#ffda88" strokeWidth="3"/>
      <path d="M0 84v6" stroke="#ffda88"/>
    </g>)}
    <rect x="75" y="108" width="68" height="40" rx="10" fill="#c76a40"/>
    <path d="M81 118h55M125 118v9M84 141h49" stroke={cream} strokeWidth="1.7"/>
    <g className={s.tag}>
      <path d="M58 83L35 99" strokeWidth="3"/>
      <circle cx="36" cy="117" r="23" fill={ochre}/>
      <circle cx="36" cy="117" r="18" fill={cream}/>
      {angles(12).map(a=><path key={a} transform={`rotate(${a} 36 117)`} d="M36 101v2"/>)}
      <path d="M26 128l7-15 13-7-7 15Z" fill="#377475"/>
      <path fill={coral} d="M33 113l13-7-7 15Z"/>
    </g>
  </>
}

const scenes = {
  'passport-and-go': Passport,
  'beyond-the-ordinary': Peaks,
  'festive-edit': Festival,
  'once-in-a-lifetime': Sky,
  'chasing-seasons': Seasons,
  'family-adventures': Pack,
}

// Individual cutting paths leave a narrow unprinted paper edge around the ink.
const cuts = {
  'passport-and-go':'M22 53Q18 39 32 36L109 17Q114 8 133 15L154 20 196 7Q210 5 203 22L187 54 161 155Q159 170 140 165L117 159 63 172Q48 176 46 161Z',
  'beyond-the-ordinary':'M9 130L26 73Q28 70 34 69Q70 5 144 30Q149 3 173 7Q202 10 187 48L179 63 206 106Q217 137 187 156L112 171 25 152Q5 152 9 130Z',
  'festive-edit':'M10 44Q3 22 30 36L40 40Q51 5 80 12L114 21 142 8Q180-1 187 38L208 33Q220 35 206 55L207 111Q210 133 185 136L174 150 143 148 121 171Q109 178 94 165L80 142 45 141 19 117 21 81Z',
  'once-in-a-lifetime':'M18 65Q26 31 75 19Q107-4 144 19L169 31Q195 39 193 71Q223 93 194 104L199 137 182 157 107 171 39 161Q7 156 24 119L23 86Z',
  'chasing-seasons':'M8 49Q15 24 49 25Q76 3 96 20L108 8 143 21Q174 6 188 46L184 57Q225 70 203 98L195 123Q218 166 170 161L108 169 62 162Q26 158 23 131L9 104 15 91Q-1 75 8 49Z',
  'family-adventures':'M9 109Q9 89 35 78L47 67Q19 30 64 27L83 22Q96-2 126 13L158 8Q194 6 176 54Q217 40 206 89L187 142Q185 168 125 170L65 166Q41 165 35 145Q4 145 9 109Z',
}

export default function HolidaySticker({slug}: {slug:HolidaySlug}) {
  const Scene = scenes[slug]
  return (
    <svg className={s.art} viewBox="0 0 220 180" aria-hidden="true" fill="none"
      stroke={ink} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <defs>
        <filter id={slug+'-grain'} colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency=".62" numOctaves="3" stitchTiles="stitch"/>
          <feColorMatrix type="saturate" values="0"/>
          <feComposite in2="SourceGraphic" operator="in"/>
        </filter>
      </defs>
      <path d={cuts[slug]} fill="#fffcf3" stroke="#fffcf3" strokeWidth="4"/>
      <Scene/>
      <path d={cuts[slug]} fill="#fff" stroke="none" opacity=".33" filter={`url(#${slug}-grain)`} style={{mixBlendMode:'multiply'}}/>
    </svg>
  )
}
