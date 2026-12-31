// CANDY MANI WEBSITE ASSISTANT V1 — deterministic, no network calls
import { journeys } from './ManiPublicKnowledge'
export type Answer = { text: string; link: string; label: string }
const answer=(text:string,path:string,label:string):Answer=>({text,link:path,label})
const norm=(s:string)=>s.toLowerCase().normalize('NFKD').replace(/\p{M}/gu,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim()
const aliases:Record<string,string>={'dubai':'united arab emirates','uae':'united arab emirates','turkey':'turkiye','türkiye':'turkiye','holland':'netherlands','korea':'south korea','uk':'united kingdom','srilanka':'sri lanka','maldivs':'maldives','japaan':'japan','ஜப்பான்':'japan','சிங்கப்பூர்':'singapore','தாய்லாந்து':'thailand','துபாய்':'united arab emirates','மாலத்தீவு':'maldives','சுவிட்சர்லாந்து':'switzerland'}
const countries=Array.from(new Set(journeys.map(j=>j.country)))
function distance(a:string,b:string){let row=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){const next=[i];for(let j=1;j<=b.length;j++)next[j]=Math.min(next[j-1]+1,row[j]+1,row[j-1]+(a[i-1]===b[j-1]?0:1));row=next}return row[b.length]}
function countryOf(text:string){const q=norm(text);const match=(v:string)=>(' '+q+' ').includes(' '+v+' ');const exact=countries.filter(c=>match(norm(c))).sort((a,b)=>b.length-a.length)[0];if(exact)return exact;for(const [a,b] of Object.entries(aliases)){if(match(norm(a))){const c=countries.find(c=>norm(c)===norm(b)||norm(c)===norm(a));if(c)return c}}
 const candidates=countries.filter(c=>!norm(c).includes(' ')&&norm(c).length>=5&&q.split(' ').some(w=>w.length>=4&&distance(w,norm(c))===1));return candidates.length===1?candidates[0]:undefined}
export function respond(question:string,previous:string[]=[]):Answer{
 const q=norm(question);const country=countryOf(question);const last=country||previous.slice().reverse().map(countryOf).find(Boolean);
 if(/\b(price|cost|budget|quote|quotation|availability|available|book now|evlo|evalo|evvalavu|selavu)\b/i.test(q)||/விலை|செலவு/.test(question))return answer('Boss, we do not show confirmed live prices or availability in this chat. Our team can prepare a personalised quotation'+(last?' for '+last:'')+' after checking your dates, travellers and preferences.','/plan','Request a quotation');
 if(/\b(visa|passport|immigration|visas)\b/.test(q)||/விசா|பாஸ்போர்ட்/.test(question))return answer('MadrasTrails offers visa assistance. Use our Visa Desk for guidance and official references. Current requirements and eligibility must be verified before travel.','/travel-desk?tool=visa','Open Visa Desk');
 if(/\b(forex|currency|exchange|exchange rate)\b/.test(q))return answer('Our Forex Desk is the place to check currency information. I cannot confirm a live exchange rate in this chat.','/travel-desk?tool=forex','Open Forex Desk');
 if(/\b(contact|phone|whatsapp|call|email|human|office|address|team)\b/.test(q)||/தொடர்பு/.test(question))return answer('You can reach the MadrasTrails team using the contact page or the WhatsApp and telephone buttons below.','/contact','Contact our team');
 if(/\b(services|service|flight|flights|hotel|hotels|insurance|cruise|cruises|transfers)\b/.test(q)||/சேவை/.test(question))return answer('Our services include flights, stays, customised holidays, visas, travel insurance, forex, airport transfers, sightseeing and experiences, customer support and luxury cruises.','/services','Explore services');
 const follow=/\b(itinerary|itineraries|package|packages|days|day|duration|route|plan|trip|holiday|journey|details|more|enna|eppadi|naal|porom)\b/.test(q)||/பயணம்|நாள்|சுற்றுலா/.test(question);
 if(country||(last&&follow)){
  const list=journeys.filter(j=>j.country===(country||last));const duration=q.match(/\b(\d{1,2})\s*(?:day|days|d|naal)\b/);let chosen=duration?list.filter(j=>j.duration===Number(duration[1])):list;let note='';if(!chosen.length){chosen=list;note='I do not see that exact duration in our published samples. Here are the existing options.\n\n'}
  const overview=chosen.slice(0,6).map(j=>`${j.country} · ${j.duration} days${j.summary?' — '+j.summary:''}`).join('\n');
  if(/\b(itinerary|day by day|details|route|enna|eppadi)\b/.test(q)&&chosen[0]?.days.length){const j=chosen[0];return answer(note+`Here is our published ${j.country} sample (${j.duration} days):\n`+j.days.map((d,i)=>`Day ${i+1}: ${d}`).join('\n')+'\n\nThis is a sample itinerary, not a confirmed booking.','/journeys','View published journeys')}
  return answer(note+`Here are our published ${country||last} sample journeys:\n${overview}\n\nAsk me for an itinerary, or visit Journeys to explore the full catalogue.`, '/journeys','View published journeys');
 }
 if(/\b(january|february|march|april|may|june|july|august|september|october|november|december|season|seasons|summer|winter|monsoon|best time|when to|q1|q2|q3|q4)\b/.test(q))return answer('Our Chasing Seasons and leave-calendar pages organise travel inspiration by time of year. Open the seasonal guide to explore the published recommendations.','/seasons','Explore seasonal travel');
 if(/\b(honeymoon|couple|romantic|family|kids|luxury|beach|wildlife|adventure|food|culture|mountains|experience|experiences|safari|wellness|shopping)\b/.test(q))return answer('Our Experience Club has eight worlds: wildlife, islands, mountains, culture and heritage, food, adventure, luxury and wellness, and city escapes. Choose a world to see the published activities and destinations.','/experiences','Choose an experience');
 if(/\b(plan|custom|customise|customize|enquiry|inquiry|booking|book|tailor|bespoke)\b/.test(q))return answer('Tell our travel team where you want to go, your travel dates and group size using Plan Your Trip. They can help customise your holiday.','/plan','Plan my trip');
 if(/\b(destination|destinations|countries|country|where|enga|polam)\b/.test(q))return answer('Explore our interactive globe and destination encyclopedia, or ask me about a country with a published journey.','/destinations','Explore the globe');
 if(/\b(journey|journeys|package|packages|itinerary|itineraries|holiday|holidays)\b/.test(q))return answer(`We have ${journeys.length} published sample journeys. Tell me a country, such as Japan, and I can find its sample itinerary.`, '/journeys','Explore journeys');
 if(/^(hi|hello|hey|vanakkam|namaste|hola)( boss| mani)?$/.test(q)||/^(வணக்கம்|ஹாய்)$/.test(question.trim()))return answer('Vanakkam, Boss! Ask me about our published journeys, visa assistance, travel services or planning a holiday.','/journeys','Explore journeys');
 if(/^(thanks|thank you|nandri)( mani| boss)?$/.test(q)||question.trim()==='நன்றி')return answer('Nandri, Boss! Happy travels.','/plan','Plan a trip');
 return answer('I could not find a reliable match in our website information. Try a country name, “Japan itinerary”, “visa assistance”, or “travel services”. For other questions, our human team can help.','/contact','Talk to our team');
}

// CANDY MANI SPEECH BUBBLE V4: navigation-first replies, not itinerary transcripts.
export function respondCompact(question:string,previous:string[]=[]):Answer{
  const q=norm(question)
  const old=respond(question,previous)
  const country=countryOf(question)||previous.slice().reverse().map(countryOf).find(Boolean)
  const reply=(text:string,path:string,label:string):Answer=>answer(text,path,label)
  const keep=(text:string):Answer=>({...old,text})
  if(old.link.includes('/plan'))return keep('Boss, share your trip details here and our team can help!')
  if(old.link.includes('tool=visa'))return keep('Passport ready, Boss? Check our visa guidance here.')
  if(old.link.includes('tool=forex'))return keep('Here is our Forex Desk, Boss! Check the currency details.')
  if(old.link.endsWith('/services'))return keep('Of course, Boss! Explore all our travel services here.')
  if(old.link.endsWith('/contact'))return keep('Our travel team can help you with that, Boss!')
  if(old.link.endsWith('/seasons')){
    const month=['january','february','march','april','may','june','july','august','september','october','november','december'].findIndex(m=>q.split(' ').includes(m))
    const quarter=q.match(/\bq([1-4])\b/)
    const n=month>=0?Math.floor(month/3)+1:quarter?Number(quarter[1]):0
    const label=['','January - March','April - June','July - September','October - December'][n]
    return n?reply('Boss, our '+label+' travel picks are right here!','/seasons?quarter=0'+n,'Explore '+label+' escapes'):keep('Find your perfect travel season here, Boss!')
  }
  if(old.link.endsWith('/experiences')){
    const styles:[RegExp,string,string][]=[[/\b(honeymoon|romantic|couple|beach|island)\b/,'island','Island escapes'],[/\b(safari|wildlife|wild)\b/,'wild','Wildlife experiences'],[/\b(mountains?|snow)\b/,'mountain','Mountain escapes'],[/\b(culture|heritage)\b/,'culture','Culture & heritage'],[/\b(food|taste)\b/,'food','Food experiences'],[/\b(adventure|thrill)\b/,'adventure','Adventure experiences'],[/\b(luxury|wellness|spa)\b/,'luxury','Luxury & wellness'],[/\b(city|shopping)\b/,'city','City escapes']]
    const hit=styles.find(([pattern])=>pattern.test(q))
    return hit?reply('This might be your vibe, Boss!','/experiences?experience='+hit[1],'Explore '+hit[2]):keep('Choose your travel vibe here, Boss!')
  }
  if(old.link.endsWith('/journeys')){
    if(country){
      const options=journeys.filter(j=>j.country===country)
      const days=q.match(/\b(\d{1,2})\s*(?:day|days|d|naal)\b/)
      const match=days?options.find(j=>j.duration===Number(days[1])):undefined
      const selected=match||(options.length===1?options[0]:undefined)
      // The installer enables deep-linking only when the existing route reads the parameter.
      const routeKey="journey"
      if(selected&&routeKey)return reply('Here is our '+selected.duration+'-day '+country+' sample, Boss!','/journeys?'+routeKey+'='+encodeURIComponent(selected.code),'View '+country+' itinerary')
      if(days&&!match)return keep('No exact duration found, Boss. Browse our published '+country+' samples here.')
      return keep('Here are our published '+country+' journeys, Boss!')
    }
    return keep('Ready for an adventure, Boss? Explore our published journeys!')
  }
  if(old.link.endsWith('/destinations'))return keep('Enga polam, Boss? Explore our destination globe here!')
  return keep('Here is the relevant page, Boss!')
}
