import {visaDestinations as candyVisaDirectory} from '@/lib/visa-guide'
export type DestinationFacts = {
  flight: string; flightNote: string; timeZone: string; timeNote: string;
  currency: string; visa: string; visaNote: string; visaUrl: string;
  days: string; season: string; months: number[]; seasonNote: string;
  wow: string; places: string[]; transport: string; food: string;
  shopping: string; souvenirs: string; tips: string; reviewed: string;
  sources: readonly {label:string;url:string}[];
}

// Editorial planning recommendations are distinct from time-sensitive travel rules.
// Add reviewed records by canonical Destination.id; never copy another country's facts.
export const encyclopedia: Record<string, DestinationFacts> = {
  egypt: {
    flight: 'Around 11 hrs',
    flightNote: 'Chennai (MAA) to Cairo (CAI), indicative connecting itinerary via Dubai. Actual total journey time depends on flight and layover.',
    timeZone: 'Africa/Cairo',
    timeNote: 'Cairo is 3 h 30 min behind Chennai in standard time and 2 h 30 min behind during daylight saving.',
    currency: 'Egyptian pound (EGP)',
    visa: 'Tourist e-Visa',
    visaNote: 'Ordinary Indian passport holders can apply through the official e-Visa portal. Confirm eligibility, documents and entry conditions before booking; approval is not guaranteed.',
    visaUrl: 'https://www.visa2egypt.gov.eg/',
    days: '7–9 days',
    season: 'Oct – Apr',
    months: [1,2,3,4,10,11,12],
    seasonNote: 'Cooler months are preferable for Cairo, Luxor and Aswan sightseeing. May–September can be very hot, particularly inland. This is an editorial recommendation, not a weather forecast.',
    wow: 'The Great Pyramid of Giza is the sole surviving wonder of the ancient world.',
    places: ['Giza pyramids & the Sphinx','Historic Cairo & Khan el-Khalili','Karnak Temple & Valley of the Kings','Aswan & Philae Temple','Nile cruise between Luxor and Aswan'],
    transport: 'Use the Cairo metro, licensed taxis or ride-hailing in cities. Trains, domestic flights and organised transfers connect major tourist centres. A Nile cruise offers a different way to explore Upper Egypt.',
    food: 'Vegetarian-friendly local favourites include koshary, fava-bean taameya and ful. Ask about animal stock, ghee and shared cooking equipment. Arrange strict vegetarian or Jain meals ahead of time.',
    shopping: 'Browse Khan el-Khalili bazaar and the Tentmakers’ Market in historic Cairo.',
    souvenirs: 'Look for modern papyrus artwork, brass lanterns, embroidered textiles and personalised cartouche jewellery. Avoid buying antiquities.',
    tips: 'Carry small amounts of Egyptian cash, sun protection and modest clothing for religious sites. Confirm current travel advisories and attraction access before your trip.',
    reviewed: '29 Dec 2026',
    sources: [
      {label:'Official Egyptian visa portal',url:'https://www.visa2egypt.gov.eg/'},
      {label:'Egypt tourism – practical information',url:'https://www.experienceegypt.eg/en/usefulinfo'},
      {label:'Egypt tourism – culture and cuisine',url:'https://www.experienceegypt.eg/en/home/Culture'},
      {label:'Egypt tourism – Cairo & Giza',url:'https://www.experienceegypt.eg/en/city/1/cairo-giza'},
      {label:'Great Pyramid – Ministry of Tourism and Antiquities',url:'https://egymonuments.gov.eg/en/monuments/the-great-pyramid'},
      {label:'Emirates – Chennai to Cairo',url:'https://www.emirates.com/in/english/destinations/maa/cai/flights-from-chennai-to-cairo/'},
      {label:'Cairo time zone comparison',url:'https://www.travelmath.com/time-change/from/Chennai%2C%2BIndia/to/Cairo%2C%2BEgypt'}
    ]
  }
}

// CANDY WORLD EDITORIAL ROLLOUT
const globalEditorial: Record<string, DestinationFacts> = {
  "japan": {
    "flight": "Est. 9–14 hrs",
    "flightNote": "Chennai to Tokyo: 9–14 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Asia/Tokyo",
    "timeNote": "Time difference is calculated for Tokyo against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Japanese yen (JPY)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "8–12 days",
    "season": "Mar–May / Oct–Nov",
    "months": [
      3,
      4,
      5,
      10,
      11
    ],
    "seasonNote": "Spring blossoms and autumn colours are popular; summer can be humid. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "The Shinkansen connects cities at remarkable speed.",
    "places": [
      "Tokyo",
      "Kyoto",
      "Mount Fuji",
      "Osaka",
      "Nara"
    ],
    "transport": "Rail, metro and IC cards",
    "food": "Shojin ryori, vegetable tempura and rice; ask about fish-based dashi",
    "shopping": "Nishiki Market and Kappabashi",
    "souvenirs": "Ceramics, tea, stationery",
    "tips": "Reserve popular trains and carry a translation of dietary needs.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "thailand": {
    "flight": "Est. 4–7 hrs",
    "flightNote": "Chennai to Bangkok: 4–7 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Asia/Bangkok",
    "timeNote": "Time difference is calculated for Bangkok against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Thai baht (THB)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "5–8 days",
    "season": "Nov–Feb",
    "months": [
      1,
      2,
      11,
      12
    ],
    "seasonNote": "Cooler dry months suit Bangkok and many beaches; Gulf island seasons differ. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Wat Arun's spires are decorated with colourful porcelain.",
    "places": [
      "Bangkok",
      "Ayutthaya",
      "Chiang Mai",
      "Phuket"
    ],
    "transport": "Metro, BTS, licensed taxis and ferries",
    "food": "Vegetable curries, tofu and mango sticky rice; request no fish sauce or shrimp paste",
    "shopping": "Chatuchak and local night markets",
    "souvenirs": "Thai silk, coconut snacks, handicrafts",
    "tips": "Dress modestly at temples and agree prices before tuk-tuk rides.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "singapore": {
    "flight": "Est. 4–5 hrs",
    "flightNote": "Chennai to Singapore: 4–5 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Asia/Singapore",
    "timeNote": "Time difference is calculated for Singapore against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Singapore dollar (SGD)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "3–5 days",
    "season": "Feb–Apr",
    "months": [
      2,
      3,
      4
    ],
    "seasonNote": "Year-round tropical climate; February–April is often a useful sightseeing window. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "The Supertree Grove combines vertical gardens with striking light displays.",
    "places": [
      "Gardens by the Bay",
      "Marina Bay",
      "Sentosa",
      "Little India"
    ],
    "transport": "MRT, buses and walking",
    "food": "Indian vegetarian restaurants, dosai, rice and vegetarian hawker stalls",
    "shopping": "Mustafa Centre, Bugis and Orchard Road",
    "souvenirs": "Orchid gifts, kaya if ingredients suit, local snacks",
    "tips": "Carry water and use covered walkways during tropical showers.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "malaysia": {
    "flight": "Est. 4–6 hrs",
    "flightNote": "Chennai to Kuala Lumpur: 4–6 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Asia/Kuala_Lumpur",
    "timeNote": "Time difference is calculated for Kuala Lumpur against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Malaysian ringgit (MYR)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "5–8 days",
    "season": "Dec–Mar / Jun–Aug",
    "months": [
      1,
      2,
      3,
      6,
      7,
      8,
      12
    ],
    "seasonNote": "West-coast and east-coast monsoon patterns differ; choose beaches accordingly. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "The Petronas Twin Towers are joined by a double-deck skybridge.",
    "places": [
      "Kuala Lumpur",
      "Batu Caves",
      "Penang",
      "Langkawi"
    ],
    "transport": "Metro, buses, ride-hailing and domestic flights",
    "food": "Banana-leaf rice, vegetarian nasi and Indian eateries; check sambal",
    "shopping": "Central Market and George Town",
    "souvenirs": "Batik, tea, pewter",
    "tips": "Remove shoes where requested at religious sites.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "indonesia": {
    "flight": "Est. 8–12 hrs",
    "flightNote": "Chennai to Denpasar (Bali): 8–12 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Asia/Makassar",
    "timeNote": "Time difference is calculated for Denpasar (Bali) against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Indonesian rupiah (IDR)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "6–9 days",
    "season": "May–Sep",
    "months": [
      5,
      6,
      7,
      8,
      9
    ],
    "seasonNote": "Dry months suit Bali's outdoor and coastal experiences; islands vary. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Bali's subak irrigation system links rice terraces with water temples.",
    "places": [
      "Ubud",
      "Uluwatu",
      "Nusa Penida",
      "Seminyak"
    ],
    "transport": "Private driver, licensed taxis and boats",
    "food": "Tempeh, tofu, vegetable nasi campur; check shrimp paste",
    "shopping": "Ubud Art Market and Sukawati",
    "souvenirs": "Woodcarving, batik, coffee",
    "tips": "Allow extra time for road traffic and respect temple dress rules.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "vietnam": {
    "flight": "Est. 6–10 hrs",
    "flightNote": "Chennai to Hanoi: 6–10 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Asia/Bangkok",
    "timeNote": "Time difference is calculated for Hanoi against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Vietnamese dong (VND)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "7–10 days",
    "season": "Mar–Apr / Oct–Nov",
    "months": [
      3,
      4,
      10,
      11
    ],
    "seasonNote": "Northern, central and southern climates differ; spring and autumn work for many routes. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Ha Long Bay is famous for limestone towers rising from the sea.",
    "places": [
      "Hanoi",
      "Ha Long Bay",
      "Hoi An",
      "Da Nang",
      "Ho Chi Minh City"
    ],
    "transport": "Domestic flights, trains, ride-hailing and buses",
    "food": "Chay restaurants, tofu, vegetable pho; check broth and fish sauce",
    "shopping": "Hoi An tailor shops and Hanoi Old Quarter",
    "souvenirs": "Silk, coffee, lacquerware",
    "tips": "Use licensed transport and confirm price before a market purchase.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "maldives": {
    "flight": "Est. 3–6 hrs",
    "flightNote": "Chennai to Malé: 3–6 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Indian/Maldives",
    "timeNote": "Time difference is calculated for Malé against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Maldivian rufiyaa (MVR)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "4–6 days",
    "season": "Dec–Apr",
    "months": [
      1,
      2,
      3,
      4,
      12
    ],
    "seasonNote": "Drier months are popular for reefs and resort stays. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "The islands are the visible tops of an immense coral-atoll system.",
    "places": [
      "Malé",
      "Maafushi",
      "resort island",
      "coral reefs"
    ],
    "transport": "Speedboats, seaplanes and local ferries",
    "food": "Resorts often arrange Indian vegetarian meals with advance notice",
    "shopping": "Malé local markets",
    "souvenirs": "Locally made crafts and coconut products",
    "tips": "Confirm transfer type and cost before selecting a resort; do not collect coral.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "srilanka": {
    "flight": "Est. 1–2 hrs",
    "flightNote": "Chennai to Colombo: 1–2 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Asia/Colombo",
    "timeNote": "Time difference is calculated for Colombo against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Sri Lankan rupee (LKR)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "6–9 days",
    "season": "Dec–Mar",
    "months": [
      1,
      2,
      3,
      12
    ],
    "seasonNote": "Southwest coast and east coast have different monsoons. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Sigiriya rises above the surrounding forest on a massive rock outcrop.",
    "places": [
      "Sigiriya",
      "Kandy",
      "Ella",
      "Galle",
      "Yala"
    ],
    "transport": "Trains, licensed drivers and tuk-tuks",
    "food": "Rice and vegetable curries, hoppers and dhal; ask about Maldive fish",
    "shopping": "Colombo and Galle Fort",
    "souvenirs": "Ceylon tea, spices, textiles",
    "tips": "Book scenic trains early and keep shoulders covered at temples.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "nepal": {
    "flight": "Est. 5–9 hrs",
    "flightNote": "Chennai to Kathmandu: 5–9 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Asia/Kathmandu",
    "timeNote": "Time difference is calculated for Kathmandu against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Nepalese rupee (NPR)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "6–9 days",
    "season": "Mar–May / Oct–Nov",
    "months": [
      3,
      4,
      5,
      10,
      11
    ],
    "seasonNote": "Spring and autumn are favoured for clearer mountain views. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Kathmandu Valley contains several distinct historic monument zones.",
    "places": [
      "Kathmandu",
      "Bhaktapur",
      "Pokhara",
      "Nagarkot"
    ],
    "transport": "Private drivers, buses and domestic flights",
    "food": "Dal bhat, vegetable momos and thukpa; check stock",
    "shopping": "Thamel and Patan",
    "souvenirs": "Pashmina, tea, handmade paper",
    "tips": "Allow acclimatisation for high-altitude activities and check road conditions.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "bhutan": {
    "flight": "Est. 6–10 hrs",
    "flightNote": "Chennai to Paro: 6–10 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Asia/Thimphu",
    "timeNote": "Time difference is calculated for Paro against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Bhutanese ngultrum (BTN)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "6–8 days",
    "season": "Mar–May / Sep–Nov",
    "months": [
      3,
      4,
      5,
      9,
      10,
      11
    ],
    "seasonNote": "Spring flowers and autumn mountain views are highlights. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Tiger's Nest monastery clings to a cliff high above Paro Valley.",
    "places": [
      "Paro",
      "Thimphu",
      "Punakha",
      "Dochula"
    ],
    "transport": "Prearranged vehicles and local taxis",
    "food": "Ema datshi, rice and vegetables; confirm dairy and other ingredients",
    "shopping": "Thimphu craft markets",
    "souvenirs": "Handwoven textiles and incense",
    "tips": "Confirm permits, tourism fees and current entry rules before travel.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "china": {
    "flight": "Est. 10–15 hrs",
    "flightNote": "Chennai to Beijing: 10–15 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Asia/Shanghai",
    "timeNote": "Time difference is calculated for Beijing against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Chinese yuan (CNY)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "8–12 days",
    "season": "Apr–May / Sep–Oct",
    "months": [
      4,
      5,
      9,
      10
    ],
    "seasonNote": "Mild shoulder seasons suit many cities; avoid major holiday crowds. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "The Terracotta Army contains thousands of individually modelled figures.",
    "places": [
      "Beijing",
      "Great Wall",
      "Xi’an",
      "Shanghai"
    ],
    "transport": "High-speed rail, metro and licensed taxis",
    "food": "Buddhist vegetarian restaurants, tofu and vegetables; check sauces",
    "shopping": "Beijing markets and Shanghai shopping streets",
    "souvenirs": "Tea, silk, porcelain",
    "tips": "Prepare approved payment methods and translation tools before arrival.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "southkorea": {
    "flight": "Est. 10–15 hrs",
    "flightNote": "Chennai to Seoul: 10–15 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Asia/Seoul",
    "timeNote": "Time difference is calculated for Seoul against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "South Korean won (KRW)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "6–9 days",
    "season": "Apr–May / Sep–Nov",
    "months": [
      4,
      5,
      9,
      10,
      11
    ],
    "seasonNote": "Spring blossoms and autumn foliage are especially attractive. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Jeju's volcanic landscapes include dramatic lava formations.",
    "places": [
      "Seoul",
      "Gyeongju",
      "Busan",
      "Jeju"
    ],
    "transport": "KTX trains, metro, buses and flights",
    "food": "Temple food, vegetarian bibimbap; confirm broth and kimchi ingredients",
    "shopping": "Insadong and Myeongdong",
    "souvenirs": "Skincare, ceramics, traditional paper",
    "tips": "Carry a Korean dietary card for fish and meat ingredients.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "taiwan": {
    "flight": "Est. 9–14 hrs",
    "flightNote": "Chennai to Taipei: 9–14 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Asia/Taipei",
    "timeNote": "Time difference is calculated for Taipei against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "New Taiwan dollar (TWD)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "6–8 days",
    "season": "Oct–Apr",
    "months": [
      1,
      2,
      3,
      4,
      10,
      11,
      12
    ],
    "seasonNote": "Cooler months suit cities; tropical storms can affect summer and autumn. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Taipei 101's huge tuned mass damper helps stabilise the tower.",
    "places": [
      "Taipei",
      "Jiufen",
      "Sun Moon Lake",
      "Tainan"
    ],
    "transport": "HSR, metro, trains and buses",
    "food": "Buddhist vegetarian buffets, tofu and vegetable dumplings",
    "shopping": "Dihua Street and night markets",
    "souvenirs": "Oolong tea, pineapple cakes, ceramics",
    "tips": "Check weather and current access before mountain trips.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "hongkong": {
    "flight": "Est. 6–10 hrs",
    "flightNote": "Chennai to Hong Kong: 6–10 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Asia/Hong_Kong",
    "timeNote": "Time difference is calculated for Hong Kong against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Hong Kong dollar (HKD)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "4–6 days",
    "season": "Oct–Dec / Mar–Apr",
    "months": [
      3,
      4,
      10,
      11,
      12
    ],
    "seasonNote": "Autumn usually offers comfortable city sightseeing. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "The Star Ferry offers a classic harbour crossing between city skylines.",
    "places": [
      "Victoria Peak",
      "Tsim Sha Tsui",
      "Lantau",
      "Central"
    ],
    "transport": "MTR, ferries, trams and buses",
    "food": "Indian eateries and Buddhist vegetarian restaurants; check stocks",
    "shopping": "Mong Kok and Sham Shui Po",
    "souvenirs": "Tea, stationery, local design gifts",
    "tips": "Use an Octopus card and check opening hours on public holidays.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "macau": {
    "flight": "Est. 8–13 hrs",
    "flightNote": "Chennai to Macau: 8–13 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Asia/Macau",
    "timeNote": "Time difference is calculated for Macau against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Macanese pataca (MOP)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "2–4 days",
    "season": "Oct–Dec / Mar–Apr",
    "months": [
      3,
      4,
      10,
      11,
      12
    ],
    "seasonNote": "Cooler months suit heritage walks. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Macau's historic centre reflects centuries of Chinese and Portuguese contact.",
    "places": [
      "Senado Square",
      "Ruins of St Paul’s",
      "Taipa",
      "Coloane"
    ],
    "transport": "Buses, hotel shuttles and walking",
    "food": "Vegetarian Chinese and Indian options; plan ahead",
    "shopping": "Taipa Village and Senado Square",
    "souvenirs": "Almond cookies if suitable, local crafts",
    "tips": "Confirm ferry or bridge transfers and entry arrangements separately.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "philippines": {
    "flight": "Est. 8–13 hrs",
    "flightNote": "Chennai to Manila: 8–13 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Asia/Manila",
    "timeNote": "Time difference is calculated for Manila against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Philippine peso (PHP)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "7–10 days",
    "season": "Dec–Apr",
    "months": [
      1,
      2,
      3,
      4,
      12
    ],
    "seasonNote": "Dry-season travel is popular, though islands have different weather. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "The Chocolate Hills turn brown in the dry season.",
    "places": [
      "Palawan",
      "Bohol",
      "Cebu",
      "Manila"
    ],
    "transport": "Domestic flights, ferries and licensed cars",
    "food": "Vegetable dishes and tofu; ask about fish sauce and meat stock",
    "shopping": "Manila markets and local craft shops",
    "souvenirs": "Woven bags, dried mango, capiz crafts",
    "tips": "Build buffer days around inter-island transfers and check storm forecasts.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "cambodia": {
    "flight": "Est. 7–11 hrs",
    "flightNote": "Chennai to Phnom Penh: 7–11 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Asia/Phnom_Penh",
    "timeNote": "Time difference is calculated for Phnom Penh against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Cambodian riel (KHR)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "5–7 days",
    "season": "Nov–Feb",
    "months": [
      1,
      2,
      11,
      12
    ],
    "seasonNote": "Cooler dry months suit temples and countryside. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Angkor was the heart of a vast Khmer urban civilisation.",
    "places": [
      "Angkor Wat",
      "Bayon",
      "Phnom Penh",
      "Kampot"
    ],
    "transport": "Tuk-tuks, licensed drivers and buses",
    "food": "Vegetable amok and tofu; check fish paste",
    "shopping": "Siem Reap craft markets",
    "souvenirs": "Krama scarves, pepper, handmade crafts",
    "tips": "Buy official temple passes and dress respectfully.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "laos": {
    "flight": "Est. 8–13 hrs",
    "flightNote": "Chennai to Vientiane: 8–13 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Asia/Vientiane",
    "timeNote": "Time difference is calculated for Vientiane against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Lao kip (LAK)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "5–8 days",
    "season": "Nov–Feb",
    "months": [
      1,
      2,
      11,
      12
    ],
    "seasonNote": "Cooler dry months suit the Mekong and waterfall excursions. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Luang Prabang blends Buddhist monasteries with historic architecture.",
    "places": [
      "Luang Prabang",
      "Kuang Si Falls",
      "Vang Vieng",
      "Vientiane"
    ],
    "transport": "Trains, buses, tuk-tuks and boats",
    "food": "Vegetable dishes, sticky rice and tofu; request no fish sauce",
    "shopping": "Luang Prabang night market",
    "souvenirs": "Handwoven textiles, coffee",
    "tips": "Check transport timetables and avoid handling unexploded objects in rural areas.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "brunei": {
    "flight": "Est. 8–13 hrs",
    "flightNote": "Chennai to Bandar Seri Begawan: 8–13 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Asia/Brunei",
    "timeNote": "Time difference is calculated for Bandar Seri Begawan against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Brunei dollar (BND)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "3–5 days",
    "season": "Feb–Apr",
    "months": [
      2,
      3,
      4
    ],
    "seasonNote": "Drier months are useful for rainforest visits; rain is possible year-round. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Kampong Ayer is an extensive historic settlement built over water.",
    "places": [
      "Omar Ali Saifuddien Mosque",
      "Kampong Ayer",
      "Ulu Temburong"
    ],
    "transport": "Water taxis, licensed drivers and buses",
    "food": "Indian restaurants and vegetable rice dishes; check ingredients",
    "shopping": "Tamu Kianggeh and local craft centres",
    "souvenirs": "Textiles, woven crafts",
    "tips": "Check mosque visiting hours and local conduct rules.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "timorleste": {
    "flight": "Est. 12–19 hrs",
    "flightNote": "Chennai to Dili: 12–19 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Asia/Dili",
    "timeNote": "Time difference is calculated for Dili against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "US dollar (USD)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "5–8 days",
    "season": "May–Oct",
    "months": [
      5,
      6,
      7,
      8,
      9,
      10
    ],
    "seasonNote": "Drier months suit roads, diving and hiking. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Atauro Island is known for rich marine biodiversity.",
    "places": [
      "Dili",
      "Atauro",
      "Mount Ramelau",
      "Jaco area"
    ],
    "transport": "Prearranged drivers, boats and local minibuses",
    "food": "Rice, vegetables and beans; arrange dietary needs in advance",
    "shopping": "Dili markets",
    "souvenirs": "Tais woven textiles and coffee",
    "tips": "Confirm road, boat and remote accommodation arrangements.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "mongolia": {
    "flight": "Est. 11–18 hrs",
    "flightNote": "Chennai to Ulaanbaatar: 11–18 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Asia/Ulaanbaatar",
    "timeNote": "Time difference is calculated for Ulaanbaatar against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Mongolian tögrög (MNT)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "8–12 days",
    "season": "Jun–Sep",
    "months": [
      6,
      7,
      8,
      9
    ],
    "seasonNote": "Summer suits steppe trips and ger camps; nights can be cold. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "The Gobi holds important dinosaur fossil sites.",
    "places": [
      "Gobi",
      "Terelj",
      "Orkhon Valley",
      "Khuvsgul"
    ],
    "transport": "Organised 4x4 trips, trains and domestic flights",
    "food": "Vegetarian meals need planning at ger camps; bring suitable snacks",
    "shopping": "Ulaanbaatar craft shops",
    "souvenirs": "Cashmere, felt crafts",
    "tips": "Allow long drive times and pack layers for remote regions.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "uzbekistan": {
    "flight": "Est. 6–10 hrs",
    "flightNote": "Chennai to Tashkent: 6–10 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Asia/Tashkent",
    "timeNote": "Time difference is calculated for Tashkent against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Uzbekistani som (UZS)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "6–9 days",
    "season": "Apr–May / Sep–Oct",
    "months": [
      4,
      5,
      9,
      10
    ],
    "seasonNote": "Spring and autumn are comfortable for Silk Road cities. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Samarkand's Registan frames three monumental madrasas.",
    "places": [
      "Tashkent",
      "Samarkand",
      "Bukhara",
      "Khiva"
    ],
    "transport": "Intercity trains and licensed taxis",
    "food": "Vegetable samsa, salads and bread; confirm meat-free plov",
    "shopping": "Chorsu Bazaar and Bukhara workshops",
    "souvenirs": "Suzani embroidery, ceramics, silk",
    "tips": "Reserve intercity trains and carry modest clothing for religious sites.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "kazakhstan": {
    "flight": "Est. 6–10 hrs",
    "flightNote": "Chennai to Almaty: 6–10 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Asia/Almaty",
    "timeNote": "Time difference is calculated for Almaty against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Kazakhstani tenge (KZT)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "6–9 days",
    "season": "May–Sep",
    "months": [
      5,
      6,
      7,
      8,
      9
    ],
    "seasonNote": "Warmer months suit lakes and mountain outings. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Charyn Canyon is carved into dramatic layered rock.",
    "places": [
      "Almaty",
      "Charyn Canyon",
      "Kolsai Lakes",
      "Astana"
    ],
    "transport": "Flights, trains and private drivers",
    "food": "Vegetable dishes and international cafes; check meat stock",
    "shopping": "Green Bazaar and craft shops",
    "souvenirs": "Felt items, chocolate, local crafts",
    "tips": "Check altitude, weather and road conditions for mountain lakes.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "kyrgyzstan": {
    "flight": "Est. 8–13 hrs",
    "flightNote": "Chennai to Bishkek: 8–13 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Asia/Bishkek",
    "timeNote": "Time difference is calculated for Bishkek against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Kyrgyzstani som (KGS)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "7–10 days",
    "season": "Jun–Sep",
    "months": [
      6,
      7,
      8,
      9
    ],
    "seasonNote": "Summer is useful for mountain roads and yurt stays. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Song-Kul sits high among open alpine pastures.",
    "places": [
      "Bishkek",
      "Issyk-Kul",
      "Song-Kul",
      "Ala Archa"
    ],
    "transport": "Private drivers and organised mountain trips",
    "food": "Bread, vegetables and dairy; prearrange meat-free yurt meals",
    "shopping": "Osh Bazaar",
    "souvenirs": "Felt shyrdak rugs, handmade textiles",
    "tips": "Pack warm layers and check access to high passes.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "tajikistan": {
    "flight": "Est. 9–15 hrs",
    "flightNote": "Chennai to Dushanbe: 9–15 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Asia/Dushanbe",
    "timeNote": "Time difference is calculated for Dushanbe against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Tajikistani somoni (TJS)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "7–12 days",
    "season": "Jun–Sep",
    "months": [
      6,
      7,
      8,
      9
    ],
    "seasonNote": "Summer suits mountain routes; access depends on road and weather. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "The Pamirs contain some of Central Asia's highest mountain landscapes.",
    "places": [
      "Dushanbe",
      "Fann Mountains",
      "Pamir region"
    ],
    "transport": "Prearranged 4x4 travel and local taxis",
    "food": "Bread, salads and vegetable dishes; plan remote meals",
    "shopping": "Mehrgon Market",
    "souvenirs": "Embroidery, dried fruit, crafts",
    "tips": "Check permits and acclimatise for high-altitude routes.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "azerbaijan": {
    "flight": "Est. 7–11 hrs",
    "flightNote": "Chennai to Baku: 7–11 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Asia/Baku",
    "timeNote": "Time difference is calculated for Baku against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Azerbaijani manat (AZN)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "5–7 days",
    "season": "Apr–Jun / Sep–Oct",
    "months": [
      4,
      5,
      6,
      9,
      10
    ],
    "seasonNote": "Spring and autumn suit Baku and countryside trips. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Gobustan preserves ancient rock carvings and nearby mud volcanoes.",
    "places": [
      "Baku",
      "Gobustan",
      "Gabala",
      "Shahdag"
    ],
    "transport": "Metro, taxis and licensed private drivers",
    "food": "Vegetable dolma and qutab; confirm fillings",
    "shopping": "Old City and local bazaars",
    "souvenirs": "Carpets from lawful sellers, tea, sweets",
    "tips": "Check border and regional travel restrictions before leaving main routes.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "georgia": {
    "flight": "Est. 8–12 hrs",
    "flightNote": "Chennai to Tbilisi: 8–12 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Asia/Tbilisi",
    "timeNote": "Time difference is calculated for Tbilisi against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Georgian lari (GEL)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "6–8 days",
    "season": "May–Oct",
    "months": [
      5,
      6,
      7,
      8,
      9,
      10
    ],
    "seasonNote": "Warmer months suit mountain landscapes; winter has ski options. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Qvevri winemaking uses large clay vessels buried underground.",
    "places": [
      "Tbilisi",
      "Kazbegi",
      "Kakheti",
      "Mtskheta"
    ],
    "transport": "Metro, minibuses and private drivers",
    "food": "Lobio, pkhali and khachapuri; check dairy",
    "shopping": "Dry Bridge Market",
    "souvenirs": "Enamel jewellery, spices, ceramics",
    "tips": "Check mountain road conditions before Kazbegi trips.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "armenia": {
    "flight": "Est. 9–14 hrs",
    "flightNote": "Chennai to Yerevan: 9–14 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Asia/Yerevan",
    "timeNote": "Time difference is calculated for Yerevan against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Armenian dram (AMD)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "5–8 days",
    "season": "May–Jun / Sep–Oct",
    "months": [
      5,
      6,
      9,
      10
    ],
    "seasonNote": "Spring and early autumn suit monastery and countryside trips. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Geghard Monastery includes chambers carved into rock.",
    "places": [
      "Yerevan",
      "Garni",
      "Geghard",
      "Lake Sevan",
      "Tatev"
    ],
    "transport": "Metro, taxis and private drivers",
    "food": "Lavash, vegetable dolma and bean dishes; verify fillings",
    "shopping": "Vernissage market",
    "souvenirs": "Woodcraft, dried fruit, textiles",
    "tips": "Check opening hours and regional travel advisories.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "unitedarabemirates": {
    "flight": "Est. 4–5 hrs",
    "flightNote": "Chennai to Dubai: 4–5 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Asia/Dubai",
    "timeNote": "Time difference is calculated for Dubai against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "UAE dirham (AED)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "5–7 days",
    "season": "Nov–Mar",
    "months": [
      1,
      2,
      3,
      11,
      12
    ],
    "seasonNote": "Cooler months suit desert and outdoor activities. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "The Burj Khalifa rises above Dubai's cityscape as the world's tallest building.",
    "places": [
      "Dubai",
      "Abu Dhabi",
      "Sharjah",
      "desert reserves"
    ],
    "transport": "Metro, taxis and intercity buses",
    "food": "Extensive Indian vegetarian options, falafel and hummus",
    "shopping": "Gold Souk, Textile Souk and malls",
    "souvenirs": "Dates, perfumes, textiles",
    "tips": "Book major observation decks and check dress rules for mosques.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "oman": {
    "flight": "Est. 4–7 hrs",
    "flightNote": "Chennai to Muscat: 4–7 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Asia/Muscat",
    "timeNote": "Time difference is calculated for Muscat against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Omani rial (OMR)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "5–8 days",
    "season": "Nov–Mar",
    "months": [
      1,
      2,
      3,
      11,
      12
    ],
    "seasonNote": "Cooler months suit wadis and deserts; Dhofar's khareef season is different. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Oman's aflaj irrigation channels have supported communities for centuries.",
    "places": [
      "Muscat",
      "Nizwa",
      "Wahiba Sands",
      "Wadi Shab"
    ],
    "transport": "Licensed drivers and rental cars; 4x4 where needed",
    "food": "Indian vegetarian restaurants, lentils and rice",
    "shopping": "Mutrah Souq and Nizwa Souq",
    "souvenirs": "Frankincense, dates, textiles",
    "tips": "Check flash-flood risks before visiting wadis.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "qatar": {
    "flight": "Est. 4–6 hrs",
    "flightNote": "Chennai to Doha: 4–6 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Asia/Qatar",
    "timeNote": "Time difference is calculated for Doha against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Qatari riyal (QAR)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "3–5 days",
    "season": "Nov–Mar",
    "months": [
      1,
      2,
      3,
      11,
      12
    ],
    "seasonNote": "Cooler weather suits waterfront walks and desert trips. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "The National Museum of Qatar evokes the shape of a desert rose.",
    "places": [
      "Doha Corniche",
      "Souq Waqif",
      "Museum of Islamic Art",
      "inland sea"
    ],
    "transport": "Metro, taxis and organised desert tours",
    "food": "Indian vegetarian restaurants, hummus and falafel",
    "shopping": "Souq Waqif and Katara",
    "souvenirs": "Spices, dates, crafts",
    "tips": "Check museum schedules and dress expectations.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "saudiarabia": {
    "flight": "Est. 5–9 hrs",
    "flightNote": "Chennai to Riyadh: 5–9 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Asia/Riyadh",
    "timeNote": "Time difference is calculated for Riyadh against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Saudi riyal (SAR)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "6–9 days",
    "season": "Nov–Mar",
    "months": [
      1,
      2,
      3,
      11,
      12
    ],
    "seasonNote": "Cooler months suit desert and heritage visits; regions vary. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Hegra has monumental Nabataean tombs carved into sandstone.",
    "places": [
      "Riyadh",
      "AlUla",
      "Jeddah",
      "Diriyah"
    ],
    "transport": "Metro where available, taxis, trains and domestic flights",
    "food": "Indian restaurants, lentils, falafel and rice",
    "shopping": "Jeddah's Al-Balad and Riyadh markets",
    "souvenirs": "Dates, incense, textiles",
    "tips": "Check site access, photography and local conduct requirements.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "bahrain": {
    "flight": "Est. 5–8 hrs",
    "flightNote": "Chennai to Manama: 5–8 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Asia/Bahrain",
    "timeNote": "Time difference is calculated for Manama against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Bahraini dinar (BHD)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "3–5 days",
    "season": "Nov–Mar",
    "months": [
      1,
      2,
      3,
      11,
      12
    ],
    "seasonNote": "Cooler months suit heritage and waterfront outings. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Bahrain Fort preserves layers of ancient settlement.",
    "places": [
      "Manama",
      "Bahrain Fort",
      "Muharraq",
      "Pearling Path"
    ],
    "transport": "Buses and taxis",
    "food": "Indian vegetarian dining, hummus and falafel",
    "shopping": "Manama Souq",
    "souvenirs": "Pearl jewellery from reputable vendors, spices",
    "tips": "Check opening hours and local etiquette.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "kuwait": {
    "flight": "Est. 5–8 hrs",
    "flightNote": "Chennai to Kuwait City: 5–8 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Asia/Kuwait",
    "timeNote": "Time difference is calculated for Kuwait City against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Kuwaiti dinar (KWD)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "3–5 days",
    "season": "Nov–Mar",
    "months": [
      1,
      2,
      3,
      11,
      12
    ],
    "seasonNote": "Cooler months suit urban and coastal outings. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Kuwait Towers are distinctive spheres on slender towers.",
    "places": [
      "Kuwait Towers",
      "Souq Al-Mubarakiya",
      "Grand Mosque"
    ],
    "transport": "Taxis and buses",
    "food": "Indian vegetarian restaurants and Middle Eastern mezze",
    "shopping": "Souq Al-Mubarakiya",
    "souvenirs": "Dates, perfumes, spices",
    "tips": "Plan outdoor activities around temperatures.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "jordan": {
    "flight": "Est. 8–12 hrs",
    "flightNote": "Chennai to Amman: 8–12 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Asia/Amman",
    "timeNote": "Time difference is calculated for Amman against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Jordanian dinar (JOD)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "6–9 days",
    "season": "Mar–May / Sep–Nov",
    "months": [
      3,
      4,
      5,
      9,
      10,
      11
    ],
    "seasonNote": "Mild months suit Petra and desert walks. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Petra's monumental façades are carved directly into sandstone.",
    "places": [
      "Petra",
      "Wadi Rum",
      "Dead Sea",
      "Amman",
      "Jerash"
    ],
    "transport": "Licensed drivers, buses and organised tours",
    "food": "Falafel, hummus, lentils and vegetable mezze",
    "shopping": "Amman downtown and craft cooperatives",
    "souvenirs": "Mosaics, olive-oil soap, spices",
    "tips": "Check regional advisories and bring sturdy walking shoes.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "israel": {
    "flight": "Est. 9–15 hrs",
    "flightNote": "Chennai to Tel Aviv: 9–15 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Asia/Jerusalem",
    "timeNote": "Time difference is calculated for Tel Aviv against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Israeli new shekel (ILS)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "6–9 days",
    "season": "Mar–May / Oct–Nov",
    "months": [
      3,
      4,
      5,
      10,
      11
    ],
    "seasonNote": "Spring and autumn usually suit sightseeing; check current travel advisories first. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "The Dead Sea lies far below mean sea level.",
    "places": [
      "Jerusalem",
      "Tel Aviv",
      "Dead Sea",
      "Haifa"
    ],
    "transport": "Trains, buses and licensed taxis where operating",
    "food": "Falafel, hummus, salads; check dietary preparation",
    "shopping": "Local markets where open",
    "souvenirs": "Olive oil, crafts, dates",
    "tips": "Verify current advisories, entry conditions and site access before planning any trip.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "turkiye": {
    "flight": "Est. 8–12 hrs",
    "flightNote": "Chennai to Istanbul: 8–12 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Europe/Istanbul",
    "timeNote": "Time difference is calculated for Istanbul against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Turkish lira (TRY)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "8–10 days",
    "season": "Apr–May / Sep–Oct",
    "months": [
      4,
      5,
      9,
      10
    ],
    "seasonNote": "Shoulder seasons suit Istanbul and Cappadocia; coast and mountains vary. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Cappadocia's fairy chimneys formed from volcanic rock shaped by erosion.",
    "places": [
      "Istanbul",
      "Cappadocia",
      "Pamukkale",
      "Ephesus"
    ],
    "transport": "Domestic flights, metro, ferries and intercity buses",
    "food": "Mercimek soup if meat-free, gözleme and vegetable meze",
    "shopping": "Grand Bazaar and spice market",
    "souvenirs": "Ceramics, towels, spices",
    "tips": "Check balloon weather and buy museum tickets from official channels.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "france": {
    "flight": "Est. 11–16 hrs",
    "flightNote": "Chennai to Paris: 11–16 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Europe/Paris",
    "timeNote": "Time difference is calculated for Paris against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Euro (EUR)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "7–10 days",
    "season": "Apr–Jun / Sep–Oct",
    "months": [
      4,
      5,
      6,
      9,
      10
    ],
    "seasonNote": "Spring and autumn suit city walks; Alps and Riviera have different seasons. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "The Eiffel Tower was built for the 1889 world's fair.",
    "places": [
      "Paris",
      "Loire Valley",
      "Provence",
      "Nice"
    ],
    "transport": "Metro, TGV and regional rail",
    "food": "Vegetarian bistros, crepes and ratatouille; check stock and cheese",
    "shopping": "Paris department stores and local markets",
    "souvenirs": "Perfume, chocolate, ceramics",
    "tips": "Book major museums ahead and validate transit tickets as required.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "italy": {
    "flight": "Est. 11–16 hrs",
    "flightNote": "Chennai to Rome: 11–16 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Europe/Rome",
    "timeNote": "Time difference is calculated for Rome against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Euro (EUR)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "8–12 days",
    "season": "Apr–Jun / Sep–Oct",
    "months": [
      4,
      5,
      6,
      9,
      10
    ],
    "seasonNote": "Shoulder seasons suit historic cities and coastal routes. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Rome's Pantheon has an immense unreinforced concrete dome.",
    "places": [
      "Rome",
      "Florence",
      "Venice",
      "Pompeii",
      "Amalfi Coast"
    ],
    "transport": "High-speed trains, metro, vaporetto and buses",
    "food": "Pizza marinara, pasta and vegetable dishes; check rennet and meat stock",
    "shopping": "Florence artisan workshops and Rome markets",
    "souvenirs": "Leather goods, ceramics, olive oil",
    "tips": "Reserve museum slots and check local tourist taxes.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "switzerland": {
    "flight": "Est. 11–16 hrs",
    "flightNote": "Chennai to Zurich: 11–16 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Europe/Zurich",
    "timeNote": "Time difference is calculated for Zurich against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Swiss franc (CHF)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "7–10 days",
    "season": "May–Sep / Dec–Feb",
    "months": [
      1,
      2,
      5,
      6,
      7,
      8,
      9,
      12
    ],
    "seasonNote": "Summer suits hiking; winter suits snow experiences. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Mountain railways climb dramatic Alpine landscapes including the Jungfrau region.",
    "places": [
      "Lucerne",
      "Interlaken",
      "Jungfrau",
      "Zermatt"
    ],
    "transport": "Trains, boats and mountain lifts",
    "food": "Vegetarian rösti, pasta, fondue if cheese suitable",
    "shopping": "Zurich and Lucerne shops",
    "souvenirs": "Chocolate, watches, local crafts",
    "tips": "Check live mountain weather and compare rail passes with actual itinerary.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "germany": {
    "flight": "Est. 10–15 hrs",
    "flightNote": "Chennai to Frankfurt: 10–15 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Europe/Berlin",
    "timeNote": "Time difference is calculated for Frankfurt against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Euro (EUR)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "7–10 days",
    "season": "May–Sep / Dec",
    "months": [
      5,
      6,
      7,
      8,
      9,
      12
    ],
    "seasonNote": "Summer suits road and rail routes; December brings festive markets. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Neuschwanstein Castle inspired generations of storybook castle imagery.",
    "places": [
      "Berlin",
      "Munich",
      "Rhine Valley",
      "Bavarian Alps"
    ],
    "transport": "ICE trains, regional rail, U-Bahn and trams",
    "food": "Vegetarian bakeries, spätzle and international dining",
    "shopping": "Munich markets and Berlin design shops",
    "souvenirs": "Woodcraft, chocolates, stationery",
    "tips": "Check ticket validation rules and Sunday shop closures.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "austria": {
    "flight": "Est. 11–16 hrs",
    "flightNote": "Chennai to Vienna: 11–16 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Europe/Vienna",
    "timeNote": "Time difference is calculated for Vienna against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Euro (EUR)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "6–9 days",
    "season": "May–Sep / Dec",
    "months": [
      5,
      6,
      7,
      8,
      9,
      12
    ],
    "seasonNote": "Summer suits alpine lakes; December has traditional markets. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Vienna's coffeehouse culture is a celebrated living tradition.",
    "places": [
      "Vienna",
      "Salzburg",
      "Hallstatt",
      "Innsbruck"
    ],
    "transport": "Rail, trams, buses and mountain lifts",
    "food": "Vegetarian dumplings, soups and international dining",
    "shopping": "Naschmarkt and Salzburg craft shops",
    "souvenirs": "Chocolate, ceramics, ornaments",
    "tips": "Reserve concerts through official venues and check mountain lift dates.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "spain": {
    "flight": "Est. 12–17 hrs",
    "flightNote": "Chennai to Madrid: 12–17 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Europe/Madrid",
    "timeNote": "Time difference is calculated for Madrid against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Euro (EUR)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "8–12 days",
    "season": "Apr–Jun / Sep–Oct",
    "months": [
      4,
      5,
      6,
      9,
      10
    ],
    "seasonNote": "Shoulder seasons suit cities; northern and southern climates differ. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "The Alhambra combines intricate geometric decoration with courtyards and water.",
    "places": [
      "Madrid",
      "Barcelona",
      "Granada",
      "Seville"
    ],
    "transport": "High-speed rail, metro and buses",
    "food": "Tortilla if eggs acceptable, gazpacho, vegetarian tapas; check ham and stock",
    "shopping": "Madrid markets and Barcelona boutiques",
    "souvenirs": "Ceramics, olive oil, fans",
    "tips": "Book Alhambra entry early and allow for later meal times.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "portugal": {
    "flight": "Est. 13–18 hrs",
    "flightNote": "Chennai to Lisbon: 13–18 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Europe/Lisbon",
    "timeNote": "Time difference is calculated for Lisbon against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Euro (EUR)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "6–9 days",
    "season": "Apr–Jun / Sep–Oct",
    "months": [
      4,
      5,
      6,
      9,
      10
    ],
    "seasonNote": "Mild shoulder seasons suit cities and coast. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Lisbon's traditional azulejo tiles decorate buildings across the city.",
    "places": [
      "Lisbon",
      "Sintra",
      "Porto",
      "Douro Valley"
    ],
    "transport": "Metro, trams, rail and buses",
    "food": "Vegetarian soups, chickpeas and plant-based cafes",
    "shopping": "Lisbon craft shops and Porto markets",
    "souvenirs": "Cork products, tiles from legitimate shops, olive oil",
    "tips": "Wear shoes with grip on steep cobbled streets.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "netherlands": {
    "flight": "Est. 11–16 hrs",
    "flightNote": "Chennai to Amsterdam: 11–16 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Europe/Amsterdam",
    "timeNote": "Time difference is calculated for Amsterdam against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Euro (EUR)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "5–8 days",
    "season": "Apr–May / Jun–Sep",
    "months": [
      4,
      5,
      6,
      7,
      8,
      9
    ],
    "seasonNote": "Spring tulips and summer cycling are highlights. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Much of the Netherlands is protected and managed by sophisticated water systems.",
    "places": [
      "Amsterdam",
      "Keukenhof in season",
      "Utrecht",
      "Zaanse Schans"
    ],
    "transport": "Trains, trams, ferries and cycle lanes",
    "food": "Vegetarian cafes, pancakes and Indonesian vegetarian meals",
    "shopping": "Albert Cuyp Market and design shops",
    "souvenirs": "Stroopwafels, ceramics, flower-themed gifts",
    "tips": "Keep clear of cycle lanes and book popular museums.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "belgium": {
    "flight": "Est. 12–17 hrs",
    "flightNote": "Chennai to Brussels: 12–17 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Europe/Brussels",
    "timeNote": "Time difference is calculated for Brussels against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Euro (EUR)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "4–7 days",
    "season": "Apr–Sep / Dec",
    "months": [
      4,
      5,
      6,
      7,
      8,
      9,
      12
    ],
    "seasonNote": "Warmer months suit medieval towns; festive markets operate in winter. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Bruges retains an extensive historic canal network.",
    "places": [
      "Brussels",
      "Bruges",
      "Ghent",
      "Antwerp"
    ],
    "transport": "Trains, trams and walking",
    "food": "Vegetarian waffles, frites cooked in suitable oil, international cafes",
    "shopping": "Brussels galleries and Antwerp shops",
    "souvenirs": "Chocolate, lace, comics",
    "tips": "Check train routes and kitchen cooking fats.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "unitedkingdom": {
    "flight": "Est. 11–15 hrs",
    "flightNote": "Chennai to London: 11–15 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Europe/London",
    "timeNote": "Time difference is calculated for London against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Pound sterling (GBP)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "8–12 days",
    "season": "May–Sep",
    "months": [
      5,
      6,
      7,
      8,
      9
    ],
    "seasonNote": "Longer daylight makes summer popular; rain is possible year-round. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "London's Underground began operating in 1863.",
    "places": [
      "London",
      "Bath",
      "Edinburgh",
      "Lake District"
    ],
    "transport": "Rail, Tube, buses and coaches",
    "food": "Excellent vegetarian and Indian dining, plant-based pub options",
    "shopping": "Camden, Covent Garden and Edinburgh shops",
    "souvenirs": "Tea, biscuits, woollen goods",
    "tips": "Use contactless transit where accepted and book intercity rail early.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "ireland": {
    "flight": "Est. 12–17 hrs",
    "flightNote": "Chennai to Dublin: 12–17 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Europe/Dublin",
    "timeNote": "Time difference is calculated for Dublin against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Euro (EUR)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "6–9 days",
    "season": "May–Sep",
    "months": [
      5,
      6,
      7,
      8,
      9
    ],
    "seasonNote": "Longer days suit coastal drives; expect changeable weather. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "The Cliffs of Moher rise dramatically above the Atlantic along Ireland's west coast.",
    "places": [
      "Dublin",
      "Galway",
      "Cliffs of Moher",
      "Killarney"
    ],
    "transport": "Rail, coaches and organised drives",
    "food": "Vegetarian cafes, soups and Indian dining",
    "shopping": "Dublin craft shops and Galway markets",
    "souvenirs": "Wool, pottery, local crafts",
    "tips": "Allow time on narrow country roads and pack waterproof layers.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "denmark": {
    "flight": "Est. 11–16 hrs",
    "flightNote": "Chennai to Copenhagen: 11–16 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Europe/Copenhagen",
    "timeNote": "Time difference is calculated for Copenhagen against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Danish krone (DKK)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "5–7 days",
    "season": "May–Sep",
    "months": [
      5,
      6,
      7,
      8,
      9
    ],
    "seasonNote": "Warmer months suit cycling and coastal excursions. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Copenhagen's harbour has been transformed into a major recreational space.",
    "places": [
      "Copenhagen",
      "Roskilde",
      "Aarhus",
      "Odense"
    ],
    "transport": "Metro, trains, buses and cycles",
    "food": "Vegetarian smørrebrød and plant-based cafes",
    "shopping": "Copenhagen design stores and markets",
    "souvenirs": "Danish design objects, ceramics",
    "tips": "Check cycle etiquette and museum closing days.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "sweden": {
    "flight": "Est. 12–17 hrs",
    "flightNote": "Chennai to Stockholm: 12–17 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Europe/Stockholm",
    "timeNote": "Time difference is calculated for Stockholm against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Swedish krona (SEK)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "6–9 days",
    "season": "Jun–Aug / Dec–Mar",
    "months": [
      1,
      2,
      3,
      6,
      7,
      8,
      12
    ],
    "seasonNote": "Summer suits islands; winter northern lights trips require suitable conditions. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Stockholm spans islands connected by numerous bridges.",
    "places": [
      "Stockholm",
      "Gothenburg",
      "Kiruna",
      "archipelago"
    ],
    "transport": "Rail, metro, ferries and flights",
    "food": "Vegetarian cafes, pea soup if meat-free and plant-based meals",
    "shopping": "Stockholm design shops",
    "souvenirs": "Design gifts, textiles, wooden crafts",
    "tips": "Use cashless payments where required and pack for season.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "norway": {
    "flight": "Est. 12–17 hrs",
    "flightNote": "Chennai to Oslo: 12–17 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Europe/Oslo",
    "timeNote": "Time difference is calculated for Oslo against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Norwegian krone (NOK)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "7–11 days",
    "season": "May–Sep / Dec–Mar",
    "months": [
      1,
      2,
      3,
      5,
      6,
      7,
      8,
      9,
      12
    ],
    "seasonNote": "Summer suits fjords; northern lights trips need dark skies and favourable weather. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Norway's fjords were carved by glaciers.",
    "places": [
      "Oslo",
      "Bergen",
      "Geirangerfjord",
      "Tromsø"
    ],
    "transport": "Rail, ferries, coaches and flights",
    "food": "Vegetarian cafes in cities; plan rural meals",
    "shopping": "Bergen shops and Oslo craft stores",
    "souvenirs": "Woollens, wooden gifts",
    "tips": "Check ferry schedules and seasonal roads.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "finland": {
    "flight": "Est. 11–16 hrs",
    "flightNote": "Chennai to Helsinki: 11–16 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Europe/Helsinki",
    "timeNote": "Time difference is calculated for Helsinki against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Euro (EUR)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "6–9 days",
    "season": "Jun–Aug / Dec–Mar",
    "months": [
      1,
      2,
      3,
      6,
      7,
      8,
      12
    ],
    "seasonNote": "Summer suits lakes; winter suits Lapland snow experiences. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Finland has a deeply rooted sauna culture.",
    "places": [
      "Helsinki",
      "Turku",
      "Rovaniemi",
      "Lakeland"
    ],
    "transport": "Rail, trams, buses and flights",
    "food": "Vegetarian cafes, berry dishes and plant-based meals",
    "shopping": "Helsinki Market Square and design stores",
    "souvenirs": "Moomin gifts, textiles, berry preserves",
    "tips": "Prepare winter clothing and check aurora forecasts without expecting sightings.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "iceland": {
    "flight": "Est. 15–22 hrs",
    "flightNote": "Chennai to Reykjavík: 15–22 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Atlantic/Reykjavik",
    "timeNote": "Time difference is calculated for Reykjavík against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Icelandic króna (ISK)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "7–10 days",
    "season": "Jun–Sep / Feb–Mar",
    "months": [
      2,
      3,
      6,
      7,
      8,
      9
    ],
    "seasonNote": "Summer suits ring-road trips; dark winter nights may offer auroras. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Iceland sits astride the Mid-Atlantic Ridge.",
    "places": [
      "Reykjavík",
      "Golden Circle",
      "south coast",
      "Jökulsárlón"
    ],
    "transport": "Organised tours and rental cars suited to conditions",
    "food": "Vegetarian restaurants in Reykjavík; plan rural food",
    "shopping": "Reykjavík design shops",
    "souvenirs": "Woollens, local crafts",
    "tips": "Check official road and weather alerts; never approach dangerous surf.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "greece": {
    "flight": "Est. 10–15 hrs",
    "flightNote": "Chennai to Athens: 10–15 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Europe/Athens",
    "timeNote": "Time difference is calculated for Athens against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Euro (EUR)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "7–10 days",
    "season": "Apr–Jun / Sep–Oct",
    "months": [
      4,
      5,
      6,
      9,
      10
    ],
    "seasonNote": "Shoulder months suit mainland sites and many islands. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "The Acropolis crowns a rocky hill above Athens.",
    "places": [
      "Athens",
      "Delphi",
      "Santorini",
      "Meteora"
    ],
    "transport": "Metro, ferries, buses and flights",
    "food": "Fava, gigantes beans, salads and vegetable dishes",
    "shopping": "Monastiraki and island artisan shops",
    "souvenirs": "Olive oil, ceramics, herbs",
    "tips": "Verify ferry schedules outside peak summer.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "czechia": {
    "flight": "Est. 11–16 hrs",
    "flightNote": "Chennai to Prague: 11–16 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Europe/Prague",
    "timeNote": "Time difference is calculated for Prague against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Czech koruna (CZK)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "5–7 days",
    "season": "Apr–Jun / Sep–Oct / Dec",
    "months": [
      4,
      5,
      6,
      9,
      10,
      12
    ],
    "seasonNote": "Spring and autumn suit heritage cities; winter has festive markets. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Prague's medieval astronomical clock is an elaborate public timepiece.",
    "places": [
      "Prague",
      "Český Krumlov",
      "Kutná Hora"
    ],
    "transport": "Trams, metro, rail and buses",
    "food": "Vegetarian cafes, potato dishes; check gravy",
    "shopping": "Prague craft shops",
    "souvenirs": "Bohemian glass from reputable sellers, wooden toys",
    "tips": "Buy transport tickets from official vendors.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "hungary": {
    "flight": "Est. 11–16 hrs",
    "flightNote": "Chennai to Budapest: 11–16 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Europe/Budapest",
    "timeNote": "Time difference is calculated for Budapest against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Hungarian forint (HUF)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "5–7 days",
    "season": "Apr–Jun / Sep–Oct",
    "months": [
      4,
      5,
      6,
      9,
      10
    ],
    "seasonNote": "Mild shoulder seasons suit Budapest and countryside trips. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Budapest is famous for thermal baths fed by hot springs.",
    "places": [
      "Budapest",
      "Eger",
      "Lake Balaton"
    ],
    "transport": "Metro, trams, rail and buses",
    "food": "Vegetarian lángos if suitable, soups and modern cafes",
    "shopping": "Great Market Hall",
    "souvenirs": "Paprika, embroidery, ceramics",
    "tips": "Check bath rules and bring appropriate swimwear.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "poland": {
    "flight": "Est. 11–16 hrs",
    "flightNote": "Chennai to Warsaw: 11–16 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Europe/Warsaw",
    "timeNote": "Time difference is calculated for Warsaw against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Polish złoty (PLN)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "6–9 days",
    "season": "May–Sep / Dec",
    "months": [
      5,
      6,
      7,
      8,
      9,
      12
    ],
    "seasonNote": "Summer suits city walks and mountains; December has markets. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Wieliczka Salt Mine contains underground chambers and salt sculptures.",
    "places": [
      "Warsaw",
      "Kraków",
      "Wieliczka",
      "Gdańsk"
    ],
    "transport": "Rail, trams and buses",
    "food": "Vegetarian pierogi, soups and milk-bar options; confirm stock",
    "shopping": "Kraków Cloth Hall and local markets",
    "souvenirs": "Amber from trusted sellers, pottery",
    "tips": "Reserve popular historic sites and respect memorial etiquette.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "croatia": {
    "flight": "Est. 12–17 hrs",
    "flightNote": "Chennai to Zagreb: 12–17 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Europe/Zagreb",
    "timeNote": "Time difference is calculated for Zagreb against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Euro (EUR)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "7–10 days",
    "season": "May–Jun / Sep",
    "months": [
      5,
      6,
      9
    ],
    "seasonNote": "Shoulder months suit the Adriatic and national parks. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Dubrovnik's historic walls encircle its old city.",
    "places": [
      "Dubrovnik",
      "Split",
      "Plitvice Lakes",
      "Zagreb"
    ],
    "transport": "Buses, ferries and licensed drivers",
    "food": "Vegetarian risotto, grilled vegetables and pasta",
    "shopping": "Split and Dubrovnik craft markets",
    "souvenirs": "Lavender, olive oil, local crafts",
    "tips": "Check park entry slots and ferry timetables.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "slovenia": {
    "flight": "Est. 12–17 hrs",
    "flightNote": "Chennai to Ljubljana: 12–17 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Europe/Ljubljana",
    "timeNote": "Time difference is calculated for Ljubljana against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Euro (EUR)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "5–8 days",
    "season": "May–Sep",
    "months": [
      5,
      6,
      7,
      8,
      9
    ],
    "seasonNote": "Warmer months suit lakes and mountain walks. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Lake Bled contains an island with a historic church.",
    "places": [
      "Ljubljana",
      "Lake Bled",
      "Postojna Cave",
      "Soča Valley"
    ],
    "transport": "Buses, trains and rental cars",
    "food": "Vegetarian štruklji if suitable and local cafes",
    "shopping": "Ljubljana Central Market",
    "souvenirs": "Honey, lace, wooden crafts",
    "tips": "Check cave tour times and hiking conditions.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "slovakia": {
    "flight": "Est. 12–17 hrs",
    "flightNote": "Chennai to Bratislava: 12–17 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Europe/Bratislava",
    "timeNote": "Time difference is calculated for Bratislava against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Euro (EUR)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "5–7 days",
    "season": "May–Sep",
    "months": [
      5,
      6,
      7,
      8,
      9
    ],
    "seasonNote": "Warmer months suit the Tatras and castle routes. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Spiš Castle is an extensive hilltop ruin.",
    "places": [
      "Bratislava",
      "High Tatras",
      "Spiš Castle",
      "Košice"
    ],
    "transport": "Trains, buses and trams",
    "food": "Vegetarian dumplings and soups; check bacon and cheese",
    "shopping": "Bratislava old-town shops",
    "souvenirs": "Folk ceramics, textiles",
    "tips": "Check mountain weather and seasonal trail closures.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "romania": {
    "flight": "Est. 11–16 hrs",
    "flightNote": "Chennai to Bucharest: 11–16 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Europe/Bucharest",
    "timeNote": "Time difference is calculated for Bucharest against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Romanian leu (RON)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "7–10 days",
    "season": "May–Sep",
    "months": [
      5,
      6,
      7,
      8,
      9
    ],
    "seasonNote": "Warmer months suit Transylvania and mountain trips. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "The painted monasteries of Bucovina have richly decorated exterior walls.",
    "places": [
      "Bucharest",
      "Brașov",
      "Sibiu",
      "Bucovina"
    ],
    "transport": "Rail, buses and private drivers",
    "food": "Vegetable zacuscă, fasting dishes and polenta; confirm toppings",
    "shopping": "Bucharest craft markets",
    "souvenirs": "Painted eggs, ceramics, textiles",
    "tips": "Check mountain-road seasons and reserve rural accommodation.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "bulgaria": {
    "flight": "Est. 11–16 hrs",
    "flightNote": "Chennai to Sofia: 11–16 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Europe/Sofia",
    "timeNote": "Time difference is calculated for Sofia against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Euro (EUR)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "6–8 days",
    "season": "May–Sep",
    "months": [
      5,
      6,
      7,
      8,
      9
    ],
    "seasonNote": "Warm months suit the coast and mountain monasteries. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Rila Monastery is known for its striking frescoed arcades.",
    "places": [
      "Sofia",
      "Plovdiv",
      "Rila Monastery",
      "Black Sea coast"
    ],
    "transport": "Trains, buses and licensed taxis",
    "food": "Shopska salad if dairy suitable, bean soup and vegetable dishes",
    "shopping": "Sofia markets and Plovdiv craft shops",
    "souvenirs": "Rose products, ceramics",
    "tips": "Check current accepted cash denominations and travel schedules.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "lithuania": {
    "flight": "Est. 12–18 hrs",
    "flightNote": "Chennai to Vilnius: 12–18 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Europe/Vilnius",
    "timeNote": "Time difference is calculated for Vilnius against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Euro (EUR)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "5–7 days",
    "season": "May–Sep",
    "months": [
      5,
      6,
      7,
      8,
      9
    ],
    "seasonNote": "Longer daylight suits Baltic cities and coastal scenery. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Vilnius has an extensive Baroque old town.",
    "places": [
      "Vilnius",
      "Trakai",
      "Kaunas",
      "Curonian Spit"
    ],
    "transport": "Rail, buses and ferries",
    "food": "Vegetarian cafes and potato dishes; verify fillings",
    "shopping": "Vilnius artisan markets",
    "souvenirs": "Linen, amber from reputable vendors",
    "tips": "Check transport to the Curonian Spit and seasonal ferries.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "latvia": {
    "flight": "Est. 12–18 hrs",
    "flightNote": "Chennai to Riga: 12–18 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Europe/Riga",
    "timeNote": "Time difference is calculated for Riga against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Euro (EUR)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "5–7 days",
    "season": "May–Sep",
    "months": [
      5,
      6,
      7,
      8,
      9
    ],
    "seasonNote": "Warmer months suit Baltic coast and national parks. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Riga is renowned for Art Nouveau architecture.",
    "places": [
      "Riga",
      "Jūrmala",
      "Gauja National Park",
      "Cēsis"
    ],
    "transport": "Trains, trams and buses",
    "food": "Vegetarian cafes, rye bread and vegetable soups",
    "shopping": "Riga Central Market",
    "souvenirs": "Linen, ceramics, berry products",
    "tips": "Pack layers for coastal wind and check rural transport.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "estonia": {
    "flight": "Est. 12–18 hrs",
    "flightNote": "Chennai to Tallinn: 12–18 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Europe/Tallinn",
    "timeNote": "Time difference is calculated for Tallinn against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Euro (EUR)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "4–7 days",
    "season": "May–Sep",
    "months": [
      5,
      6,
      7,
      8,
      9
    ],
    "seasonNote": "Long summer days suit islands and medieval streets. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Tallinn preserves a remarkable medieval old town.",
    "places": [
      "Tallinn",
      "Tartu",
      "Saaremaa",
      "Lahemaa"
    ],
    "transport": "Trams, buses, trains and ferries",
    "food": "Vegetarian cafes and plant-based restaurants",
    "shopping": "Tallinn craft shops",
    "souvenirs": "Wool, juniper wood crafts, chocolate",
    "tips": "Book island ferries and check shop hours.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "luxembourg": {
    "flight": "Est. 12–17 hrs",
    "flightNote": "Chennai to Luxembourg City: 12–17 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Europe/Luxembourg",
    "timeNote": "Time difference is calculated for Luxembourg City against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Euro (EUR)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "3–5 days",
    "season": "May–Sep",
    "months": [
      5,
      6,
      7,
      8,
      9
    ],
    "seasonNote": "Warmer months suit forest trails and historic towns. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Luxembourg's fortifications follow dramatic ravines.",
    "places": [
      "Luxembourg City",
      "Vianden",
      "Mullerthal"
    ],
    "transport": "Public rail, trams and buses",
    "food": "Vegetarian cafes and international dining",
    "shopping": "City centre boutiques and artisan shops",
    "souvenirs": "Chocolate, ceramics",
    "tips": "Check trail conditions and museum hours.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "malta": {
    "flight": "Est. 12–18 hrs",
    "flightNote": "Chennai to Valletta: 12–18 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Europe/Malta",
    "timeNote": "Time difference is calculated for Valletta against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Euro (EUR)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "5–7 days",
    "season": "Apr–Jun / Sep–Oct",
    "months": [
      4,
      5,
      6,
      9,
      10
    ],
    "seasonNote": "Mild months suit heritage walks and island excursions. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Malta's megalithic temples date back thousands of years.",
    "places": [
      "Valletta",
      "Mdina",
      "Gozo",
      "Three Cities"
    ],
    "transport": "Buses, ferries and licensed taxis",
    "food": "Vegetarian pastizzi if suitable, vegetable dishes and cafes",
    "shopping": "Valletta shops and Ta' Qali crafts",
    "souvenirs": "Glassware, lace, local honey",
    "tips": "Book limited-capacity historic sites early.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "cyprus": {
    "flight": "Est. 9–15 hrs",
    "flightNote": "Chennai to Larnaca: 9–15 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Asia/Nicosia",
    "timeNote": "Time difference is calculated for Larnaca against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Euro (EUR)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "5–8 days",
    "season": "Apr–Jun / Sep–Oct",
    "months": [
      4,
      5,
      6,
      9,
      10
    ],
    "seasonNote": "Spring and autumn suit archaeological sites and coastal trips. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Paphos preserves elaborate ancient floor mosaics.",
    "places": [
      "Paphos",
      "Larnaca",
      "Troodos",
      "Limassol"
    ],
    "transport": "Buses and rental cars or licensed drivers",
    "food": "Vegetarian meze, beans and halloumi if suitable",
    "shopping": "Nicosia and Lefkara workshops",
    "souvenirs": "Lace, olive oil, ceramics",
    "tips": "Check entry and crossing rules for any itinerary involving different administrations.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "albania": {
    "flight": "Est. 12–18 hrs",
    "flightNote": "Chennai to Tirana: 12–18 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Europe/Tirane",
    "timeNote": "Time difference is calculated for Tirana against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Albanian lek (ALL)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "6–9 days",
    "season": "May–Jun / Sep",
    "months": [
      5,
      6,
      9
    ],
    "seasonNote": "Shoulder months suit the Riviera and historic towns. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Berat is known for hillside rows of Ottoman-era houses.",
    "places": [
      "Tirana",
      "Berat",
      "Gjirokastër",
      "Albanian Riviera"
    ],
    "transport": "Buses and private drivers",
    "food": "Vegetable byrek, salads and bean dishes",
    "shopping": "Tirana markets and artisan shops",
    "souvenirs": "Olive oil, textiles, ceramics",
    "tips": "Allow time for mountain roads and check bus departure points.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "montenegro": {
    "flight": "Est. 13–19 hrs",
    "flightNote": "Chennai to Podgorica: 13–19 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Europe/Podgorica",
    "timeNote": "Time difference is calculated for Podgorica against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Euro (EUR)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "5–8 days",
    "season": "May–Jun / Sep",
    "months": [
      5,
      6,
      9
    ],
    "seasonNote": "Mild months suit the coast; mountains have seasonal access. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "The Bay of Kotor winds between steep mountains and historic towns.",
    "places": [
      "Kotor",
      "Budva",
      "Durmitor",
      "Lake Skadar"
    ],
    "transport": "Buses, boats and private drivers",
    "food": "Vegetable dishes, cheese if suitable and salads",
    "shopping": "Kotor old-town shops",
    "souvenirs": "Olive oil, honey, crafts",
    "tips": "Check cruise-day crowds and road conditions.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "bosniaandherzegovina": {
    "flight": "Est. 13–19 hrs",
    "flightNote": "Chennai to Sarajevo: 13–19 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Europe/Sarajevo",
    "timeNote": "Time difference is calculated for Sarajevo against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Convertible mark (BAM)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "5–8 days",
    "season": "May–Sep",
    "months": [
      5,
      6,
      7,
      8,
      9
    ],
    "seasonNote": "Warm months suit heritage towns and national parks. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Mostar's reconstructed Old Bridge spans the Neretva River.",
    "places": [
      "Sarajevo",
      "Mostar",
      "Blagaj",
      "Una National Park"
    ],
    "transport": "Buses, trains and private drivers",
    "food": "Vegetable pita and bean dishes; check meat stock",
    "shopping": "Baščaršija bazaar",
    "souvenirs": "Copperware, coffee sets, textiles",
    "tips": "Stay on marked routes in rural areas and check local advisories.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "northmacedonia": {
    "flight": "Est. 12–18 hrs",
    "flightNote": "Chennai to Skopje: 12–18 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Europe/Skopje",
    "timeNote": "Time difference is calculated for Skopje against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Macedonian denar (MKD)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "5–7 days",
    "season": "May–Sep",
    "months": [
      5,
      6,
      7,
      8,
      9
    ],
    "seasonNote": "Warm months suit lake and countryside trips. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Lake Ohrid is an ancient lake with distinctive biodiversity.",
    "places": [
      "Skopje",
      "Ohrid",
      "Matka Canyon",
      "Bitola"
    ],
    "transport": "Buses and private drivers",
    "food": "Tavče gravče if meat-free, salads and vegetable dishes",
    "shopping": "Skopje Old Bazaar",
    "souvenirs": "Filigree from reputable sellers, pottery",
    "tips": "Check boat schedules and modest dress at monasteries.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "serbia": {
    "flight": "Est. 11–17 hrs",
    "flightNote": "Chennai to Belgrade: 11–17 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Europe/Belgrade",
    "timeNote": "Time difference is calculated for Belgrade against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Serbian dinar (RSD)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "5–8 days",
    "season": "May–Sep",
    "months": [
      5,
      6,
      7,
      8,
      9
    ],
    "seasonNote": "Warm months suit city walks and national parks. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Belgrade's fortress overlooks the meeting of two rivers.",
    "places": [
      "Belgrade",
      "Novi Sad",
      "Tara National Park",
      "Niš"
    ],
    "transport": "Buses, rail and licensed taxis",
    "food": "Prebranac beans and fasting dishes; confirm ingredients",
    "shopping": "Belgrade markets and craft shops",
    "souvenirs": "Ajvar, ceramics, textiles",
    "tips": "Check current regional border and transit conditions.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "moldova": {
    "flight": "Est. 12–18 hrs",
    "flightNote": "Chennai to Chișinău: 12–18 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Europe/Chisinau",
    "timeNote": "Time difference is calculated for Chișinău against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Moldovan leu (MDL)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "4–6 days",
    "season": "May–Jun / Sep–Oct",
    "months": [
      5,
      6,
      9,
      10
    ],
    "seasonNote": "Spring and autumn suit countryside and cellar tours. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Moldova is known for extensive underground wine cellars.",
    "places": [
      "Chișinău",
      "Orheiul Vechi",
      "Soroca",
      "Cricova"
    ],
    "transport": "Buses, licensed cars and organised tours",
    "food": "Mămăligă, vegetable dishes and bean stews",
    "shopping": "Chișinău markets",
    "souvenirs": "Textiles, honey, crafts",
    "tips": "Check regional advisories and book cellar tours in advance.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "russia": {
    "flight": "Est. 10–17 hrs",
    "flightNote": "Chennai to Moscow: 10–17 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Europe/Moscow",
    "timeNote": "Time difference is calculated for Moscow against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Russian ruble (RUB)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "7–10 days",
    "season": "May–Sep",
    "months": [
      5,
      6,
      7,
      8,
      9
    ],
    "seasonNote": "Summer offers longer days; verify current travel advisories first. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "The Moscow Metro is known for ornate station interiors.",
    "places": [
      "Moscow",
      "Saint Petersburg",
      "Golden Ring"
    ],
    "transport": "Metro, rail and licensed transport where operating",
    "food": "Vegetarian cafes, buckwheat and vegetable soups; check stock",
    "shopping": "Local craft shops",
    "souvenirs": "Matryoshka dolls, crafts",
    "tips": "Check travel advisories, payment restrictions and flight availability before planning.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "australia": {
    "flight": "Est. 13–19 hrs",
    "flightNote": "Chennai to Sydney: 13–19 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Australia/Sydney",
    "timeNote": "Time difference is calculated for Sydney against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Australian dollar (AUD)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "9–14 days",
    "season": "Mar–May / Sep–Nov",
    "months": [
      3,
      4,
      5,
      9,
      10,
      11
    ],
    "seasonNote": "Spring and autumn suit southern cities; tropical north has different seasons. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "The Great Barrier Reef is an immense coral reef system.",
    "places": [
      "Sydney",
      "Melbourne",
      "Great Ocean Road",
      "Cairns"
    ],
    "transport": "Domestic flights, trains, trams and organised drives",
    "food": "Excellent vegetarian and Indian dining in major cities",
    "shopping": "Queen Victoria Market and local design shops",
    "souvenirs": "Local art from reputable sellers, macadamias",
    "tips": "Declare food and natural products under biosecurity rules.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "newzealand": {
    "flight": "Est. 17–24 hrs",
    "flightNote": "Chennai to Auckland: 17–24 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Pacific/Auckland",
    "timeNote": "Time difference is calculated for Auckland against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "New Zealand dollar (NZD)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "10–14 days",
    "season": "Nov–Mar",
    "months": [
      1,
      2,
      3,
      11,
      12
    ],
    "seasonNote": "Summer suits road trips; alpine conditions can change quickly. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Rotorua has active geothermal landscapes shaped by volcanic activity.",
    "places": [
      "Auckland",
      "Rotorua",
      "Queenstown",
      "Milford Sound"
    ],
    "transport": "Domestic flights, coaches, rental cars and ferries",
    "food": "Vegetarian cafes and Indian meals in towns; plan remote dining",
    "shopping": "Local craft markets",
    "souvenirs": "Māori-made crafts from legitimate sellers, merino, honey",
    "tips": "Allow longer driving times and follow biosecurity declarations.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "fiji": {
    "flight": "Est. 20–30 hrs",
    "flightNote": "Chennai to Nadi: 20–30 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Pacific/Fiji",
    "timeNote": "Time difference is calculated for Nadi against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Fijian dollar (FJD)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "6–9 days",
    "season": "May–Oct",
    "months": [
      5,
      6,
      7,
      8,
      9,
      10
    ],
    "seasonNote": "Drier months are popular for island holidays. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Fiji's islands range from volcanic highlands to small coral islands.",
    "places": [
      "Mamanucas",
      "Yasawas",
      "Coral Coast",
      "Suva"
    ],
    "transport": "Resort boats, domestic flights, taxis and buses",
    "food": "Indo-Fijian vegetarian curries and dhal; arrange resort meals",
    "shopping": "Nadi markets and craft centres",
    "souvenirs": "Woven crafts, masi-inspired textiles",
    "tips": "Confirm boat connections and village etiquette.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "samoa": {
    "flight": "Est. 22–33 hrs",
    "flightNote": "Chennai to Apia: 22–33 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Pacific/Apia",
    "timeNote": "Time difference is calculated for Apia against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Samoan tālā (WST)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "6–8 days",
    "season": "May–Oct",
    "months": [
      5,
      6,
      7,
      8,
      9,
      10
    ],
    "seasonNote": "Drier months suit waterfalls and coastal outings. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "To Sua Ocean Trench is a natural swimming basin linked to the sea.",
    "places": [
      "Upolu",
      "To Sua",
      "Savai’i",
      "Lalomanu"
    ],
    "transport": "Rental cars, taxis and inter-island ferry",
    "food": "Taro, coconut and vegetables; confirm preparation",
    "shopping": "Apia markets",
    "souvenirs": "Woven goods, crafts",
    "tips": "Ask about Sunday closures, swim access and village customs.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "vanuatu": {
    "flight": "Est. 20–30 hrs",
    "flightNote": "Chennai to Port Vila: 20–30 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Pacific/Efate",
    "timeNote": "Time difference is calculated for Port Vila against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Vanuatu vatu (VUV)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "6–9 days",
    "season": "May–Oct",
    "months": [
      5,
      6,
      7,
      8,
      9,
      10
    ],
    "seasonNote": "Drier months suit islands; volcanic and weather access varies. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Mount Yasur is an active volcano on Tanna.",
    "places": [
      "Efate",
      "Tanna",
      "Espiritu Santo"
    ],
    "transport": "Domestic flights, licensed drivers and boats",
    "food": "Root vegetables and coconut dishes; arrange vegetarian meals",
    "shopping": "Port Vila markets",
    "souvenirs": "Woven baskets, local crafts",
    "tips": "Check volcano access, marine weather and local advisories.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "tonga": {
    "flight": "Est. 22–33 hrs",
    "flightNote": "Chennai to Nuku'alofa: 22–33 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Pacific/Tongatapu",
    "timeNote": "Time difference is calculated for Nuku'alofa against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Tongan paʻanga (TOP)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "6–9 days",
    "season": "May–Oct",
    "months": [
      5,
      6,
      7,
      8,
      9,
      10
    ],
    "seasonNote": "Drier months suit island outings; whale tours are seasonal and regulated. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Tonga is a Polynesian kingdom spread across many islands.",
    "places": [
      "Tongatapu",
      "Vava’u",
      "Ha’apai"
    ],
    "transport": "Domestic flights, boats and taxis",
    "food": "Taro, breadfruit and vegetable dishes; prearrange meals",
    "shopping": "Talamahu Market",
    "souvenirs": "Woven mats and tapa crafts",
    "tips": "Check inter-island schedules and respectful wildlife tour operators.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "palau": {
    "flight": "Est. 14–23 hrs",
    "flightNote": "Chennai to Koror: 14–23 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Pacific/Palau",
    "timeNote": "Time difference is calculated for Koror against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "US dollar (USD)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "6–8 days",
    "season": "Dec–Apr",
    "months": [
      1,
      2,
      3,
      4,
      12
    ],
    "seasonNote": "Drier months can suit marine activities; weather and access vary. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "The Rock Islands form a striking maze of limestone islets.",
    "places": [
      "Rock Islands",
      "Koror",
      "Babeldaob",
      "Jellyfish Lake if open"
    ],
    "transport": "Licensed boats, taxis and organised tours",
    "food": "Vegetarian meals in hotels and Asian restaurants; arrange ahead",
    "shopping": "Koror craft shops",
    "souvenirs": "Local carvings from legal sellers",
    "tips": "Respect marine permits and do not collect coral or shells.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "papuanewguinea": {
    "flight": "Est. 16–25 hrs",
    "flightNote": "Chennai to Port Moresby: 16–25 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Pacific/Port_Moresby",
    "timeNote": "Time difference is calculated for Port Moresby against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Papua New Guinean kina (PGK)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "8–12 days",
    "season": "May–Oct",
    "months": [
      5,
      6,
      7,
      8,
      9,
      10
    ],
    "seasonNote": "Drier months can help access; weather varies by province. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Papua New Guinea is home to hundreds of languages.",
    "places": [
      "Port Moresby",
      "Mount Hagen",
      "Sepik region",
      "Madang"
    ],
    "transport": "Domestic flights and vetted local guides",
    "food": "Sweet potato, greens and coconut; arrange remote meals",
    "shopping": "Local craft markets with a guide",
    "souvenirs": "Bilum bags and contemporary woodcraft",
    "tips": "Check current advisories and arrange vetted transport before travel.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "kenya": {
    "flight": "Est. 8–13 hrs",
    "flightNote": "Chennai to Nairobi: 8–13 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Africa/Nairobi",
    "timeNote": "Time difference is calculated for Nairobi against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Kenyan shilling (KES)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "7–10 days",
    "season": "Jan–Feb / Jun–Oct",
    "months": [
      1,
      2,
      6,
      7,
      8,
      9,
      10
    ],
    "seasonNote": "Drier months suit many reserves; migration timing varies. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "The Maasai Mara is part of a vast wildlife ecosystem connected to the Serengeti.",
    "places": [
      "Nairobi",
      "Maasai Mara",
      "Amboseli",
      "Lake Naivasha"
    ],
    "transport": "Safari vehicles, domestic flights and licensed transfers",
    "food": "Indian vegetarian food in cities; arrange lodge meals",
    "shopping": "Maasai markets and craft cooperatives",
    "souvenirs": "Beadwork, baskets, tea",
    "tips": "Follow ranger instructions and book reputable safari operators.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "tanzania": {
    "flight": "Est. 10–16 hrs",
    "flightNote": "Chennai to Dar es Salaam: 10–16 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Africa/Dar_es_Salaam",
    "timeNote": "Time difference is calculated for Dar es Salaam against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Tanzanian shilling (TZS)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "8–12 days",
    "season": "Jan–Feb / Jun–Oct",
    "months": [
      1,
      2,
      6,
      7,
      8,
      9,
      10
    ],
    "seasonNote": "Dry periods suit many safari routes; Zanzibar conditions vary. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Ngorongoro Crater is a vast volcanic caldera rich in wildlife.",
    "places": [
      "Serengeti",
      "Ngorongoro",
      "Zanzibar",
      "Tarangire"
    ],
    "transport": "Safari vehicles, flights and ferries",
    "food": "Indian vegetarian options in cities; prearrange safari meals",
    "shopping": "Zanzibar markets and artisan shops",
    "souvenirs": "Spices, baskets, local textiles",
    "tips": "Check park rules and coastal tides.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "southafrica": {
    "flight": "Est. 14–20 hrs",
    "flightNote": "Chennai to Cape Town: 14–20 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Africa/Johannesburg",
    "timeNote": "Time difference is calculated for Cape Town against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "South African rand (ZAR)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "9–13 days",
    "season": "May–Sep / Nov–Mar",
    "months": [
      1,
      2,
      3,
      5,
      6,
      7,
      8,
      9,
      11,
      12
    ],
    "seasonNote": "Cape summer suits the coast; dry winter suits many wildlife reserves. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Table Mountain forms a striking flat-topped landmark above Cape Town.",
    "places": [
      "Cape Town",
      "Garden Route",
      "Kruger area",
      "Winelands"
    ],
    "transport": "Domestic flights, licensed drivers and safari vehicles",
    "food": "Indian vegetarian dining and plant-based cafes; arrange lodges",
    "shopping": "V&A Waterfront and local craft markets",
    "souvenirs": "Rooibos tea, beadwork, textiles",
    "tips": "Plan transport carefully, follow current advisories and check park rules.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "mauritius": {
    "flight": "Est. 6–11 hrs",
    "flightNote": "Chennai to Port Louis: 6–11 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Indian/Mauritius",
    "timeNote": "Time difference is calculated for Port Louis against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Mauritian rupee (MUR)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "5–8 days",
    "season": "May–Nov",
    "months": [
      5,
      6,
      7,
      8,
      9,
      10,
      11
    ],
    "seasonNote": "Cooler drier months suit many outdoor activities; east and west conditions differ. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Le Morne Brabant combines a dramatic coastal mountain with important heritage.",
    "places": [
      "Le Morne",
      "Chamarel",
      "Port Louis",
      "Île aux Cerfs"
    ],
    "transport": "Licensed taxis, rental cars, buses and boats",
    "food": "Dhal puri, vegetable curries and Indian vegetarian food",
    "shopping": "Port Louis Central Market and craft shops",
    "souvenirs": "Tea, spices, textiles",
    "tips": "Check cyclone forecasts in the warm season and boat conditions.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "seychelles": {
    "flight": "Est. 7–12 hrs",
    "flightNote": "Chennai to Mahé: 7–12 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Indian/Mahe",
    "timeNote": "Time difference is calculated for Mahé against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Seychellois rupee (SCR)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "5–8 days",
    "season": "Apr–May / Oct–Nov",
    "months": [
      4,
      5,
      10,
      11
    ],
    "seasonNote": "Intermonsoon periods often offer calmer seas; beaches differ. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "The Vallée de Mai protects the distinctive coco de mer palm.",
    "places": [
      "Mahé",
      "Praslin",
      "La Digue"
    ],
    "transport": "Ferries, domestic flights, buses and taxis",
    "food": "Vegetarian Creole meals can be arranged; confirm sauces",
    "shopping": "Victoria market and local craft villages",
    "souvenirs": "Spices and locally made crafts",
    "tips": "Buy only permitted plant products and confirm ferry schedules.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "morocco": {
    "flight": "Est. 13–19 hrs",
    "flightNote": "Chennai to Casablanca: 13–19 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Africa/Casablanca",
    "timeNote": "Time difference is calculated for Casablanca against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Moroccan dirham (MAD)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "8–11 days",
    "season": "Mar–May / Sep–Nov",
    "months": [
      3,
      4,
      5,
      9,
      10,
      11
    ],
    "seasonNote": "Spring and autumn suit cities and desert trips. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Fès is home to a vast historic medina of winding lanes.",
    "places": [
      "Marrakech",
      "Fès",
      "Chefchaouen",
      "Sahara region"
    ],
    "transport": "Trains, licensed drivers and buses",
    "food": "Vegetable tagine, couscous and lentil dishes; check stock",
    "shopping": "Medina souks and craft cooperatives",
    "souvenirs": "Ceramics, argan products, leather",
    "tips": "Use reputable guides and check Ramadan opening hours.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "tunisia": {
    "flight": "Est. 12–18 hrs",
    "flightNote": "Chennai to Tunis: 12–18 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Africa/Tunis",
    "timeNote": "Time difference is calculated for Tunis against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Tunisian dinar (TND)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "6–9 days",
    "season": "Mar–May / Sep–Oct",
    "months": [
      3,
      4,
      5,
      9,
      10
    ],
    "seasonNote": "Mild shoulder months suit ancient sites and coastal towns. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "El Jem has a monumental Roman amphitheatre.",
    "places": [
      "Carthage",
      "Sidi Bou Said",
      "El Jem",
      "Kairouan"
    ],
    "transport": "Rail, buses and licensed drivers",
    "food": "Vegetable couscous, salads and lentils; check tuna and stock",
    "shopping": "Tunis medina and craft shops",
    "souvenirs": "Ceramics, olive oil, woven goods",
    "tips": "Check current regional advisories and site access.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "algeria": {
    "flight": "Est. 13–20 hrs",
    "flightNote": "Chennai to Algiers: 13–20 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Africa/Algiers",
    "timeNote": "Time difference is calculated for Algiers against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Algerian dinar (DZD)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "7–10 days",
    "season": "Mar–May / Oct–Nov",
    "months": [
      3,
      4,
      5,
      10,
      11
    ],
    "seasonNote": "Milder months suit northern heritage; desert travel needs specialist planning. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Timgad preserves the grid of an ancient Roman city.",
    "places": [
      "Algiers",
      "Timgad",
      "Tipasa",
      "Tassili n’Ajjer where accessible"
    ],
    "transport": "Domestic flights, licensed guides and private drivers",
    "food": "Vegetable couscous and bean dishes; arrange dietary needs",
    "shopping": "Algiers craft shops",
    "souvenirs": "Ceramics, textiles, dates",
    "tips": "Verify current advisories and permits before remote desert travel.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "namibia": {
    "flight": "Est. 15–22 hrs",
    "flightNote": "Chennai to Windhoek: 15–22 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Africa/Windhoek",
    "timeNote": "Time difference is calculated for Windhoek against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Namibian dollar (NAD)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "8–12 days",
    "season": "May–Oct",
    "months": [
      5,
      6,
      7,
      8,
      9,
      10
    ],
    "seasonNote": "Drier winter months suit many wildlife routes and desert drives. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Sossusvlei's towering dunes frame ancient salt and clay pans.",
    "places": [
      "Sossusvlei",
      "Etosha",
      "Swakopmund",
      "Damaraland"
    ],
    "transport": "Vetted self-drive or private safari vehicles",
    "food": "Vegetarian meals in towns; arrange lodge and remote meals",
    "shopping": "Windhoek craft centres",
    "souvenirs": "Baskets, woodcraft, textiles",
    "tips": "Plan fuel, water and driving distances; avoid driving after dark on remote roads.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "botswana": {
    "flight": "Est. 15–22 hrs",
    "flightNote": "Chennai to Gaborone: 15–22 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Africa/Gaborone",
    "timeNote": "Time difference is calculated for Gaborone against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Botswana pula (BWP)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "7–10 days",
    "season": "May–Oct",
    "months": [
      5,
      6,
      7,
      8,
      9,
      10
    ],
    "seasonNote": "Dry months suit many wildlife trips; delta flooding varies seasonally. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "The Okavango is an inland delta that spreads water across the Kalahari.",
    "places": [
      "Okavango Delta",
      "Chobe",
      "Makgadikgadi"
    ],
    "transport": "Safari vehicles, small aircraft and licensed boats",
    "food": "Arrange vegetarian lodge meals in advance",
    "shopping": "Maun and Gaborone craft cooperatives",
    "souvenirs": "Handwoven baskets, beadwork",
    "tips": "Confirm luggage limits on bush flights and follow guide instructions.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "zimbabwe": {
    "flight": "Est. 14–21 hrs",
    "flightNote": "Chennai to Harare: 14–21 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Africa/Harare",
    "timeNote": "Time difference is calculated for Harare against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Zimbabwe Gold (ZWG); confirm accepted currencies",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "6–9 days",
    "season": "May–Sep",
    "months": [
      5,
      6,
      7,
      8,
      9
    ],
    "seasonNote": "Drier months suit safari routes; waterfall flow varies. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Victoria Falls is a spectacular curtain of water shared with Zambia.",
    "places": [
      "Victoria Falls",
      "Hwange",
      "Great Zimbabwe"
    ],
    "transport": "Domestic flights, licensed transfers and safari vehicles",
    "food": "Vegetarian options at lodges; arrange ahead",
    "shopping": "Victoria Falls craft markets",
    "souvenirs": "Stone sculpture from reputable sellers, baskets",
    "tips": "Check current payment, border and park arrangements.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "zambia": {
    "flight": "Est. 13–20 hrs",
    "flightNote": "Chennai to Lusaka: 13–20 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Africa/Lusaka",
    "timeNote": "Time difference is calculated for Lusaka against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Zambian kwacha (ZMW)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "7–10 days",
    "season": "May–Oct",
    "months": [
      5,
      6,
      7,
      8,
      9,
      10
    ],
    "seasonNote": "Dry months suit many safari routes; Victoria Falls flow varies. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "South Luangwa is renowned for guided walking safari traditions.",
    "places": [
      "Victoria Falls",
      "South Luangwa",
      "Lower Zambezi"
    ],
    "transport": "Flights, safari vehicles and licensed transfers",
    "food": "Vegetables, nshima and beans; prearrange lodge meals",
    "shopping": "Lusaka craft markets",
    "souvenirs": "Baskets, textiles, woodcraft",
    "tips": "Follow wildlife guides and check seasonal camp access.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "rwanda": {
    "flight": "Est. 11–17 hrs",
    "flightNote": "Chennai to Kigali: 11–17 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Africa/Kigali",
    "timeNote": "Time difference is calculated for Kigali against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Rwandan franc (RWF)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "5–8 days",
    "season": "Jun–Sep / Dec–Feb",
    "months": [
      1,
      2,
      6,
      7,
      8,
      9,
      12
    ],
    "seasonNote": "Drier periods often suit forest trekking, though rain is possible. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Volcanoes National Park protects habitat for mountain gorillas.",
    "places": [
      "Kigali",
      "Volcanoes National Park",
      "Lake Kivu",
      "Nyungwe"
    ],
    "transport": "Licensed private drivers and organised tours",
    "food": "Beans, vegetable dishes and potatoes; arrange lodge meals",
    "shopping": "Kimironko Market and craft cooperatives",
    "souvenirs": "Agaseke baskets, coffee",
    "tips": "Reserve any wildlife permits through authorised channels.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "uganda": {
    "flight": "Est. 10–16 hrs",
    "flightNote": "Chennai to Entebbe: 10–16 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Africa/Kampala",
    "timeNote": "Time difference is calculated for Entebbe against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Ugandan shilling (UGX)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "7–11 days",
    "season": "Jan–Feb / Jun–Sep",
    "months": [
      1,
      2,
      6,
      7,
      8,
      9
    ],
    "seasonNote": "Drier months suit many wildlife routes and forest walks. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Bwindi protects habitat for mountain gorillas.",
    "places": [
      "Bwindi",
      "Queen Elizabeth National Park",
      "Jinja",
      "Kibale"
    ],
    "transport": "Safari vehicles, domestic flights and licensed drivers",
    "food": "Matoke, beans and vegetables; arrange lodge meals",
    "shopping": "Kampala craft markets",
    "souvenirs": "Coffee, woven crafts",
    "tips": "Check permit requirements, regional advisories and road access.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "madagascar": {
    "flight": "Est. 13–20 hrs",
    "flightNote": "Chennai to Antananarivo: 13–20 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Indian/Antananarivo",
    "timeNote": "Time difference is calculated for Antananarivo against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Malagasy ariary (MGA)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "9–13 days",
    "season": "May–Oct",
    "months": [
      5,
      6,
      7,
      8,
      9,
      10
    ],
    "seasonNote": "Drier months suit many roads and nature reserves. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Madagascar's lemurs evolved in isolation and many species occur nowhere else.",
    "places": [
      "Avenue of the Baobabs",
      "Andasibe",
      "Nosy Be",
      "Isalo"
    ],
    "transport": "Domestic flights and vetted private drivers",
    "food": "Rice, beans and vegetables; plan remote vegetarian meals",
    "shopping": "Antananarivo artisan markets",
    "souvenirs": "Vanilla, raffia crafts",
    "tips": "Allow buffer days for roads and flights; avoid wildlife products.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "mozambique": {
    "flight": "Est. 14–21 hrs",
    "flightNote": "Chennai to Maputo: 14–21 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Africa/Maputo",
    "timeNote": "Time difference is calculated for Maputo against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Mozambican metical (MZN)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "6–10 days",
    "season": "May–Oct",
    "months": [
      5,
      6,
      7,
      8,
      9,
      10
    ],
    "seasonNote": "Drier months suit many southern beaches and marine activities. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Bazaruto has extensive dunes, reefs and seagrass habitats.",
    "places": [
      "Maputo",
      "Bazaruto",
      "Tofo",
      "Vilankulo"
    ],
    "transport": "Domestic flights, licensed drivers and boats",
    "food": "Rice, beans and vegetables; arrange resort meals",
    "shopping": "Maputo craft markets",
    "souvenirs": "Cashews, textiles, crafts",
    "tips": "Check current regional advisories and licensed marine operators.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "ghana": {
    "flight": "Est. 13–20 hrs",
    "flightNote": "Chennai to Accra: 13–20 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Africa/Accra",
    "timeNote": "Time difference is calculated for Accra against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Ghanaian cedi (GHS)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "6–9 days",
    "season": "Nov–Mar",
    "months": [
      1,
      2,
      3,
      11,
      12
    ],
    "seasonNote": "Drier months suit many coastal and heritage routes. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Cape Coast Castle preserves difficult and important history of the transatlantic slave trade.",
    "places": [
      "Accra",
      "Cape Coast",
      "Kakum",
      "Kumasi"
    ],
    "transport": "Licensed drivers, coaches and domestic flights",
    "food": "Red-red beans, plantain and rice; check fish ingredients",
    "shopping": "Makola and craft centres",
    "souvenirs": "Kente-inspired textiles, baskets",
    "tips": "Approach heritage sites respectfully and check market opening times.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "senegal": {
    "flight": "Est. 16–23 hrs",
    "flightNote": "Chennai to Dakar: 16–23 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Africa/Dakar",
    "timeNote": "Time difference is calculated for Dakar against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "West African CFA franc (XOF)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "6–9 days",
    "season": "Nov–Apr",
    "months": [
      1,
      2,
      3,
      4,
      11,
      12
    ],
    "seasonNote": "Drier months suit Atlantic coast and heritage travel. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Gorée Island preserves important historical sites connected with slavery.",
    "places": [
      "Dakar",
      "Gorée",
      "Saint-Louis",
      "Sine-Saloum"
    ],
    "transport": "Licensed taxis, drivers and boats",
    "food": "Millet, rice and vegetables; arrange meat-free dishes",
    "shopping": "Dakar artisan villages and markets",
    "souvenirs": "Textiles, baskets, contemporary art",
    "tips": "Check current ferry timetables and local advisories.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "ethiopia": {
    "flight": "Est. 8–12 hrs",
    "flightNote": "Chennai to Addis Ababa: 8–12 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Africa/Addis_Ababa",
    "timeNote": "Time difference is calculated for Addis Ababa against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Ethiopian birr (ETB)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "7–10 days",
    "season": "Oct–Feb",
    "months": [
      1,
      2,
      10,
      11,
      12
    ],
    "seasonNote": "Drier months suit many highland routes; check current access first. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Lalibela has rock-hewn churches carved from solid stone.",
    "places": [
      "Addis Ababa",
      "Lalibela",
      "Gondar",
      "Simien Mountains where accessible"
    ],
    "transport": "Domestic flights and vetted local drivers",
    "food": "Ethiopian fasting cuisine includes lentils, vegetables and injera",
    "shopping": "Addis Ababa craft shops",
    "souvenirs": "Coffee, woven textiles",
    "tips": "Check current advisories and regional access; allow altitude adjustment.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "caboverde": {
    "flight": "Est. 18–26 hrs",
    "flightNote": "Chennai to Praia: 18–26 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Atlantic/Cape_Verde",
    "timeNote": "Time difference is calculated for Praia against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Cape Verdean escudo (CVE)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "6–9 days",
    "season": "Nov–Jun",
    "months": [
      1,
      2,
      3,
      4,
      5,
      6,
      11,
      12
    ],
    "seasonNote": "Drier months suit beaches and island walks; winds vary. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Fogo Island has a prominent volcanic cone and crater landscapes.",
    "places": [
      "Sal",
      "Boa Vista",
      "Santo Antão",
      "Fogo"
    ],
    "transport": "Inter-island flights, ferries and licensed drivers",
    "food": "Beans, vegetables and rice; arrange meat-free cachupa",
    "shopping": "Local craft markets",
    "souvenirs": "Coffee, woven goods",
    "tips": "Confirm island transfer schedules and trail conditions.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "malawi": {
    "flight": "Est. 13–21 hrs",
    "flightNote": "Chennai to Lilongwe: 13–21 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Africa/Blantyre",
    "timeNote": "Time difference is calculated for Lilongwe against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Malawian kwacha (MWK)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "7–10 days",
    "season": "May–Oct",
    "months": [
      5,
      6,
      7,
      8,
      9,
      10
    ],
    "seasonNote": "Drier months suit lake and wildlife trips. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Lake Malawi is renowned for its diverse cichlid fish.",
    "places": [
      "Lake Malawi",
      "Liwonde",
      "Mount Mulanje"
    ],
    "transport": "Licensed drivers, boats and organised tours",
    "food": "Nsima, beans and greens; arrange lodge meals",
    "shopping": "Local craft markets",
    "souvenirs": "Woodcraft, baskets",
    "tips": "Check safe swimming guidance and current road access.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "benin": {
    "flight": "Est. 15–22 hrs",
    "flightNote": "Chennai to Cotonou: 15–22 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Africa/Porto-Novo",
    "timeNote": "Time difference is calculated for Cotonou against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "West African CFA franc (XOF)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "5–8 days",
    "season": "Nov–Feb",
    "months": [
      1,
      2,
      11,
      12
    ],
    "seasonNote": "Drier months suit southern heritage routes; check current advisories. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Ganvié is a settlement built on stilts over water.",
    "places": [
      "Ouidah",
      "Abomey",
      "Ganvié",
      "Cotonou"
    ],
    "transport": "Licensed drivers and local boats",
    "food": "Beans, rice and vegetables; confirm sauces",
    "shopping": "Cotonou artisan markets",
    "souvenirs": "Textiles, baskets",
    "tips": "Use vetted guides and check regional travel advisories.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "gabon": {
    "flight": "Est. 15–22 hrs",
    "flightNote": "Chennai to Libreville: 15–22 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Africa/Libreville",
    "timeNote": "Time difference is calculated for Libreville against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Central African CFA franc (XAF)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "7–10 days",
    "season": "Jun–Sep",
    "months": [
      6,
      7,
      8,
      9
    ],
    "seasonNote": "Drier periods suit some rainforest routes; access varies. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Loango combines rainforest, lagoons and Atlantic coastline.",
    "places": [
      "Loango",
      "Lopé",
      "Libreville"
    ],
    "transport": "Organised transfers, boats and domestic flights",
    "food": "Vegetarian meals need advance arrangements outside cities",
    "shopping": "Libreville craft markets",
    "souvenirs": "Woven goods and contemporary art",
    "tips": "Confirm park permits, guides and transport before travel.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "canada": {
    "flight": "Est. 18–26 hrs",
    "flightNote": "Chennai to Toronto: 18–26 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "America/Toronto",
    "timeNote": "Time difference is calculated for Toronto against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Canadian dollar (CAD)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "10–14 days",
    "season": "May–Sep",
    "months": [
      5,
      6,
      7,
      8,
      9
    ],
    "seasonNote": "Summer suits many routes; winter is suitable for snow activities. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "The Canadian Rockies contain spectacular glacial lakes and peaks.",
    "places": [
      "Toronto",
      "Niagara Falls",
      "Banff",
      "Vancouver"
    ],
    "transport": "Domestic flights, rail and rental cars",
    "food": "Extensive vegetarian and Indian dining in major cities",
    "shopping": "St Lawrence Market and local craft shops",
    "souvenirs": "Maple products, locally made crafts",
    "tips": "Check national park access, driving distances and winter road conditions.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "unitedstates": {
    "flight": "Est. 19–27 hrs",
    "flightNote": "Chennai to New York: 19–27 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "America/New_York",
    "timeNote": "Time difference is calculated for New York against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "US dollar (USD)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "10–14 days",
    "season": "Apr–Jun / Sep–Oct",
    "months": [
      4,
      5,
      6,
      9,
      10
    ],
    "seasonNote": "Shoulder seasons suit many city routes; regional climates vary widely. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Yellowstone contains extensive geothermal features including geysers.",
    "places": [
      "New York",
      "Washington DC",
      "Grand Canyon",
      "San Francisco"
    ],
    "transport": "Domestic flights, metro, trains and rental cars",
    "food": "Wide vegetarian and Indian dining options; rural choices vary",
    "shopping": "Local markets, outlet centres and design stores",
    "souvenirs": "Local food gifts, crafts, apparel",
    "tips": "Budget for tax and tips; check park reservations and distances.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "mexico": {
    "flight": "Est. 22–32 hrs",
    "flightNote": "Chennai to Mexico City: 22–32 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "America/Mexico_City",
    "timeNote": "Time difference is calculated for Mexico City against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Mexican peso (MXN)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "9–13 days",
    "season": "Nov–Apr",
    "months": [
      1,
      2,
      3,
      4,
      11,
      12
    ],
    "seasonNote": "Drier months suit many heritage routes; elevations and coast vary. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Chichén Itzá preserves monumental Maya architecture.",
    "places": [
      "Mexico City",
      "Teotihuacán",
      "Oaxaca",
      "Yucatán"
    ],
    "transport": "Domestic flights, authorised taxis and intercity coaches",
    "food": "Bean tacos, vegetable dishes and corn; ask about lard and stock",
    "shopping": "Oaxaca artisan markets",
    "souvenirs": "Alebrijes, textiles, pottery",
    "tips": "Check regional travel advisories and use vetted transport.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "brazil": {
    "flight": "Est. 22–32 hrs",
    "flightNote": "Chennai to Rio de Janeiro: 22–32 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "America/Sao_Paulo",
    "timeNote": "Time difference is calculated for Rio de Janeiro against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Brazilian real (BRL)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "10–14 days",
    "season": "May–Sep",
    "months": [
      5,
      6,
      7,
      8,
      9
    ],
    "seasonNote": "Cooler months suit many southern routes; Amazon and northeast climates differ. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "The Iguaçu Falls system spans a dramatic forested river boundary.",
    "places": [
      "Rio de Janeiro",
      "Iguaçu Falls",
      "Amazon region",
      "Salvador"
    ],
    "transport": "Domestic flights, metro and licensed drivers",
    "food": "Vegetarian restaurants and rice-bean dishes; check meat preparation",
    "shopping": "Rio and Salvador craft markets",
    "souvenirs": "Coffee, textiles, local crafts",
    "tips": "Check regional advisories and use licensed transport.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "argentina": {
    "flight": "Est. 24–34 hrs",
    "flightNote": "Chennai to Buenos Aires: 24–34 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "America/Argentina/Buenos_Aires",
    "timeNote": "Time difference is calculated for Buenos Aires against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Argentine peso (ARS)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "10–14 days",
    "season": "Oct–Apr",
    "months": [
      1,
      2,
      3,
      4,
      10,
      11,
      12
    ],
    "seasonNote": "Southern summer suits Patagonia; Buenos Aires has milder shoulder seasons. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Perito Moreno Glacier is known for its striking ice-front calving.",
    "places": [
      "Buenos Aires",
      "Patagonia",
      "Mendoza",
      "Iguazú"
    ],
    "transport": "Domestic flights, coaches and licensed taxis",
    "food": "Vegetarian cafes, empanadas and pasta; check fillings",
    "shopping": "San Telmo market and artisan shops",
    "souvenirs": "Mate gourds, leather goods, textiles",
    "tips": "Check payment options and book remote transport early.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "peru": {
    "flight": "Est. 26–36 hrs",
    "flightNote": "Chennai to Lima: 26–36 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "America/Lima",
    "timeNote": "Time difference is calculated for Lima against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Peruvian sol (PEN)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "9–13 days",
    "season": "May–Sep",
    "months": [
      5,
      6,
      7,
      8,
      9
    ],
    "seasonNote": "Dry Andean months suit many mountain itineraries. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Machu Picchu sits on a ridge above the Urubamba Valley.",
    "places": [
      "Lima",
      "Cusco",
      "Sacred Valley",
      "Machu Picchu",
      "Arequipa"
    ],
    "transport": "Domestic flights, authorised taxis, trains and guides",
    "food": "Quinoa, potatoes and vegetable dishes; check stocks",
    "shopping": "Cusco and Pisac artisan markets",
    "souvenirs": "Alpaca textiles, ceramics",
    "tips": "Acclimatise before high-altitude trips and reserve official entry slots.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "chile": {
    "flight": "Est. 25–35 hrs",
    "flightNote": "Chennai to Santiago: 25–35 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "America/Santiago",
    "timeNote": "Time difference is calculated for Santiago against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Chilean peso (CLP)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "10–14 days",
    "season": "Nov–Mar",
    "months": [
      1,
      2,
      3,
      11,
      12
    ],
    "seasonNote": "Southern summer suits Patagonia; Atacama is a different climate zone. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "The Atacama contains exceptionally dry desert landscapes.",
    "places": [
      "Santiago",
      "Atacama",
      "Torres del Paine",
      "Valparaíso"
    ],
    "transport": "Domestic flights, coaches and organised drives",
    "food": "Vegetarian cafes and vegetable dishes; plan remote meals",
    "shopping": "Santiago craft markets",
    "souvenirs": "Lapis lazuli from reputable sellers, textiles",
    "tips": "Check park reservations and mountain weather.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "colombia": {
    "flight": "Est. 24–34 hrs",
    "flightNote": "Chennai to Bogotá: 24–34 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "America/Bogota",
    "timeNote": "Time difference is calculated for Bogotá against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Colombian peso (COP)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "8–12 days",
    "season": "Dec–Mar / Jul–Aug",
    "months": [
      1,
      2,
      3,
      7,
      8,
      12
    ],
    "seasonNote": "Relatively drier periods suit many routes; climate depends on altitude. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Colombia's coffee landscapes follow steep green Andean hillsides.",
    "places": [
      "Cartagena",
      "Medellín",
      "Bogotá",
      "Coffee Region"
    ],
    "transport": "Domestic flights, metro and licensed transport",
    "food": "Arepas, beans and vegetable dishes; confirm fillings",
    "shopping": "Cartagena craft shops and Medellín markets",
    "souvenirs": "Coffee, woven bags, ceramics",
    "tips": "Check current regional advisories and use vetted transport.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "ecuador": {
    "flight": "Est. 26–36 hrs",
    "flightNote": "Chennai to Quito: 26–36 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "America/Guayaquil",
    "timeNote": "Time difference is calculated for Quito against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "US dollar (USD)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "9–13 days",
    "season": "Jun–Sep",
    "months": [
      6,
      7,
      8,
      9
    ],
    "seasonNote": "Drier highland months suit Andean trips; Galápagos seasons differ. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "The Galápagos inspired major advances in understanding evolution.",
    "places": [
      "Quito",
      "Galápagos Islands",
      "Cuenca",
      "Cotopaxi"
    ],
    "transport": "Domestic flights, licensed drivers and boats",
    "food": "Quinoa, vegetable soups and beans; arrange island meals",
    "shopping": "Otavalo market",
    "souvenirs": "Textiles, chocolate, legal crafts",
    "tips": "Check park rules, biosecurity and altitude precautions.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "bolivia": {
    "flight": "Est. 27–38 hrs",
    "flightNote": "Chennai to La Paz: 27–38 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "America/La_Paz",
    "timeNote": "Time difference is calculated for La Paz against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Boliviano (BOB)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "8–12 days",
    "season": "May–Oct",
    "months": [
      5,
      6,
      7,
      8,
      9,
      10
    ],
    "seasonNote": "Drier months suit highland road trips; salt-flat mirror conditions are seasonal. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Salar de Uyuni is an immense salt flat.",
    "places": [
      "La Paz",
      "Salar de Uyuni",
      "Lake Titicaca",
      "Sucre"
    ],
    "transport": "Organised 4x4 tours, domestic flights and licensed taxis",
    "food": "Quinoa, potatoes and vegetable dishes; arrange remote meals",
    "shopping": "La Paz craft markets",
    "souvenirs": "Woven textiles, ceramics",
    "tips": "Acclimatise carefully and check road conditions.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "uruguay": {
    "flight": "Est. 25–35 hrs",
    "flightNote": "Chennai to Montevideo: 25–35 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "America/Montevideo",
    "timeNote": "Time difference is calculated for Montevideo against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Uruguayan peso (UYU)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "6–9 days",
    "season": "Nov–Mar",
    "months": [
      1,
      2,
      3,
      11,
      12
    ],
    "seasonNote": "Warmer months suit the Atlantic coast and cities. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Colonia del Sacramento preserves a historic riverside quarter.",
    "places": [
      "Montevideo",
      "Colonia",
      "Punta del Este",
      "José Ignacio"
    ],
    "transport": "Buses, ferries and rental cars",
    "food": "Vegetarian cafes, pasta and vegetable dishes",
    "shopping": "Montevideo markets",
    "souvenirs": "Mate gourds, wool crafts",
    "tips": "Check ferry schedules and seasonal beach services.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "paraguay": {
    "flight": "Est. 25–36 hrs",
    "flightNote": "Chennai to Asunción: 25–36 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "America/Asuncion",
    "timeNote": "Time difference is calculated for Asunción against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Paraguayan guaraní (PYG)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "5–8 days",
    "season": "May–Sep",
    "months": [
      5,
      6,
      7,
      8,
      9
    ],
    "seasonNote": "Cooler months suit heritage and countryside routes. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "The Jesuit Missions preserve monumental red-stone ruins.",
    "places": [
      "Asunción",
      "Jesuit Missions",
      "Ybycuí",
      "Encarnación"
    ],
    "transport": "Licensed drivers and coaches",
    "food": "Chipa if ingredients suit, corn dishes, beans and vegetables",
    "shopping": "Asunción artisan markets",
    "souvenirs": "Ñandutí lace, crafts",
    "tips": "Check long-distance schedules and heat conditions.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "guyana": {
    "flight": "Est. 27–38 hrs",
    "flightNote": "Chennai to Georgetown: 27–38 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "America/Guyana",
    "timeNote": "Time difference is calculated for Georgetown against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Guyanese dollar (GYD)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "7–10 days",
    "season": "Feb–Apr / Sep–Nov",
    "months": [
      2,
      3,
      4,
      9,
      10,
      11
    ],
    "seasonNote": "Drier periods can improve rainforest access; weather varies. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Kaieteur Falls drops from a sandstone plateau into rainforest.",
    "places": [
      "Kaieteur",
      "Georgetown",
      "Iwokrama"
    ],
    "transport": "Charter flights, vetted guides and boats",
    "food": "Indo-Guyanese vegetarian curries and dhal; arrange forest meals",
    "shopping": "Georgetown markets",
    "souvenirs": "Locally made crafts, spices",
    "tips": "Book remote travel with reputable operators and confirm current conditions.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "suriname": {
    "flight": "Est. 25–36 hrs",
    "flightNote": "Chennai to Paramaribo: 25–36 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "America/Paramaribo",
    "timeNote": "Time difference is calculated for Paramaribo against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Surinamese dollar (SRD)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "6–9 days",
    "season": "Feb–Apr / Sep–Nov",
    "months": [
      2,
      3,
      4,
      9,
      10,
      11
    ],
    "seasonNote": "Drier periods suit some rainforest excursions. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Paramaribo's historic centre has distinctive wooden architecture.",
    "places": [
      "Paramaribo",
      "Brownsberg",
      "Central Suriname Nature Reserve"
    ],
    "transport": "Vetted drivers, boats and organised trips",
    "food": "Indo-Surinamese roti and vegetable dishes; confirm preparation",
    "shopping": "Paramaribo markets",
    "souvenirs": "Textiles, local crafts",
    "tips": "Arrange remote transport and check weather before excursions.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "costarica": {
    "flight": "Est. 24–34 hrs",
    "flightNote": "Chennai to San José: 24–34 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "America/Costa_Rica",
    "timeNote": "Time difference is calculated for San José against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Costa Rican colón (CRC)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "9–12 days",
    "season": "Dec–Apr",
    "months": [
      1,
      2,
      3,
      4,
      12
    ],
    "seasonNote": "Drier months suit much of the Pacific side; Caribbean weather differs. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Cloud forests support remarkable biodiversity.",
    "places": [
      "Arenal",
      "Monteverde",
      "Manuel Antonio",
      "Tortuguero"
    ],
    "transport": "Shuttles, buses, rental cars and boats",
    "food": "Gallo pinto, vegetables and plant-based cafes; check stock",
    "shopping": "San José artisan markets",
    "souvenirs": "Coffee, chocolate, painted crafts",
    "tips": "Reserve park entry and use reputable wildlife guides.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "panama": {
    "flight": "Est. 24–34 hrs",
    "flightNote": "Chennai to Panama City: 24–34 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "America/Panama",
    "timeNote": "Time difference is calculated for Panama City against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Balboa (PAB) and US dollar (USD)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "6–9 days",
    "season": "Dec–Apr",
    "months": [
      1,
      2,
      3,
      4,
      12
    ],
    "seasonNote": "Drier months suit many city and island trips. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "The Panama Canal joins the Atlantic and Pacific through a lock system.",
    "places": [
      "Panama Canal",
      "Casco Viejo",
      "Bocas del Toro",
      "Boquete"
    ],
    "transport": "Domestic flights, metro, shuttles and boats",
    "food": "Rice, beans and vegetables; check stocks",
    "shopping": "Panama City artisan markets",
    "souvenirs": "Mola textiles from legitimate makers, coffee",
    "tips": "Check island transfer weather and regional advisories.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "guatemala": {
    "flight": "Est. 25–35 hrs",
    "flightNote": "Chennai to Guatemala City: 25–35 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "America/Guatemala",
    "timeNote": "Time difference is calculated for Guatemala City against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Guatemalan quetzal (GTQ)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "7–10 days",
    "season": "Nov–Apr",
    "months": [
      1,
      2,
      3,
      4,
      11,
      12
    ],
    "seasonNote": "Drier months suit highland and Maya heritage routes. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Tikal's temple pyramids rise above the jungle canopy.",
    "places": [
      "Antigua",
      "Lake Atitlán",
      "Tikal",
      "Chichicastenango"
    ],
    "transport": "Vetted shuttles, boats and domestic flights",
    "food": "Beans, corn tortillas and vegetable dishes; ask about lard",
    "shopping": "Chichicastenango market",
    "souvenirs": "Handwoven textiles, coffee",
    "tips": "Check current advisories and arrange vetted intercity transport.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "belize": {
    "flight": "Est. 26–36 hrs",
    "flightNote": "Chennai to Belize City: 26–36 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "America/Belize",
    "timeNote": "Time difference is calculated for Belize City against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Belize dollar (BZD)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "7–10 days",
    "season": "Dec–Apr",
    "months": [
      1,
      2,
      3,
      4,
      12
    ],
    "seasonNote": "Drier months suit reef and inland heritage outings. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "The Great Blue Hole is a large marine sinkhole.",
    "places": [
      "Great Blue Hole",
      "Caye Caulker",
      "Xunantunich",
      "San Ignacio"
    ],
    "transport": "Water taxis, small aircraft and licensed shuttles",
    "food": "Rice, beans and vegetables; arrange meals in small lodges",
    "shopping": "Local artisan markets",
    "souvenirs": "Chocolate, woven crafts",
    "tips": "Use licensed reef operators and follow marine protection rules.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "nicaragua": {
    "flight": "Est. 26–36 hrs",
    "flightNote": "Chennai to Managua: 26–36 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "America/Managua",
    "timeNote": "Time difference is calculated for Managua against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Nicaraguan córdoba (NIO)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "7–10 days",
    "season": "Dec–Apr",
    "months": [
      1,
      2,
      3,
      4,
      12
    ],
    "seasonNote": "Drier months suit lakes and volcanic landscapes; check current advisories. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Ometepe is an island formed by two volcanoes in Lake Nicaragua.",
    "places": [
      "Granada",
      "Ometepe",
      "León",
      "Masaya"
    ],
    "transport": "Vetted shuttles and ferries",
    "food": "Gallo pinto, plantain and vegetables; confirm cooking fats",
    "shopping": "Masaya craft markets",
    "souvenirs": "Hammocks, pottery, coffee",
    "tips": "Verify current advisories and volcano access.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "elsalvador": {
    "flight": "Est. 25–35 hrs",
    "flightNote": "Chennai to San Salvador: 25–35 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "America/El_Salvador",
    "timeNote": "Time difference is calculated for San Salvador against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "US dollar (USD)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "5–8 days",
    "season": "Nov–Apr",
    "months": [
      1,
      2,
      3,
      4,
      11,
      12
    ],
    "seasonNote": "Drier months suit Pacific and highland outings. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Joya de Cerén preserves a village buried by volcanic ash.",
    "places": [
      "Ruta de las Flores",
      "Suchitoto",
      "Santa Ana",
      "Joya de Cerén"
    ],
    "transport": "Licensed shuttles and private drivers",
    "food": "Bean pupusas, rice and vegetables; confirm cheese and fillings",
    "shopping": "Local craft markets",
    "souvenirs": "Coffee, textiles, crafts",
    "tips": "Check current local advisories and surf conditions.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "honduras": {
    "flight": "Est. 26–36 hrs",
    "flightNote": "Chennai to Tegucigalpa: 26–36 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "America/Tegucigalpa",
    "timeNote": "Time difference is calculated for Tegucigalpa against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Honduran lempira (HNL)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "6–9 days",
    "season": "Dec–Apr",
    "months": [
      1,
      2,
      3,
      4,
      12
    ],
    "seasonNote": "Dry mainland months suit many routes; Caribbean island weather differs. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Copán preserves intricate Maya carvings and monumental stairways.",
    "places": [
      "Roatán",
      "Copán",
      "Utila",
      "Pico Bonito where accessible"
    ],
    "transport": "Vetted drivers, domestic flights and ferries",
    "food": "Beans, tortillas and plantain; arrange meat-free meals",
    "shopping": "Local craft markets",
    "souvenirs": "Coffee, textiles, crafts",
    "tips": "Check current advisories and use vetted transfers.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "cuba": {
    "flight": "Est. 24–34 hrs",
    "flightNote": "Chennai to Havana: 24–34 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "America/Havana",
    "timeNote": "Time difference is calculated for Havana against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Cuban peso (CUP)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "8–11 days",
    "season": "Nov–Apr",
    "months": [
      1,
      2,
      3,
      4,
      11,
      12
    ],
    "seasonNote": "Cooler dry months suit heritage cities; check current service availability. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Old Havana preserves distinctive historic plazas and streets.",
    "places": [
      "Havana",
      "Trinidad",
      "Viñales",
      "Varadero"
    ],
    "transport": "Prearranged licensed drivers and coaches",
    "food": "Rice, beans and vegetables; plan ahead for supply limitations",
    "shopping": "Havana artisan markets",
    "souvenirs": "Contemporary art, crafts",
    "tips": "Confirm current payment, transport and accommodation arrangements.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "jamaica": {
    "flight": "Est. 24–34 hrs",
    "flightNote": "Chennai to Kingston: 24–34 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "America/Jamaica",
    "timeNote": "Time difference is calculated for Kingston against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Jamaican dollar (JMD)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "6–9 days",
    "season": "Dec–Apr",
    "months": [
      1,
      2,
      3,
      4,
      12
    ],
    "seasonNote": "Drier months suit many beaches and mountain trips. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "The Blue Mountains are known for their coffee-growing landscapes.",
    "places": [
      "Montego Bay",
      "Negril",
      "Blue Mountains",
      "Kingston"
    ],
    "transport": "Licensed transfers and organised trips",
    "food": "Ital-inspired meals, vegetables and beans; confirm preparation",
    "shopping": "Local craft markets",
    "souvenirs": "Coffee, spices, art",
    "tips": "Check local advisories and arrange vetted transport.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "dominicanrepublic": {
    "flight": "Est. 24–34 hrs",
    "flightNote": "Chennai to Santo Domingo: 24–34 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "America/Santo_Domingo",
    "timeNote": "Time difference is calculated for Santo Domingo against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Dominican peso (DOP)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "6–9 days",
    "season": "Dec–Apr",
    "months": [
      1,
      2,
      3,
      4,
      12
    ],
    "seasonNote": "Drier months suit many coastal routes; mountain weather varies. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Santo Domingo's historic colonial zone preserves early European-built urban heritage in the Americas.",
    "places": [
      "Punta Cana",
      "Santo Domingo",
      "Samaná",
      "Jarabacoa"
    ],
    "transport": "Licensed shuttles, buses and domestic transfers",
    "food": "Rice, beans, plantains; confirm stock and resort options",
    "shopping": "Santo Domingo craft markets",
    "souvenirs": "Larimar from reputable sellers, cacao",
    "tips": "Check regional weather and licensed excursion operators.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "bahamas": {
    "flight": "Est. 24–34 hrs",
    "flightNote": "Chennai to Nassau: 24–34 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "America/Nassau",
    "timeNote": "Time difference is calculated for Nassau against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Bahamian dollar (BSD)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "5–8 days",
    "season": "Dec–Apr",
    "months": [
      1,
      2,
      3,
      4,
      12
    ],
    "seasonNote": "Drier cooler months are popular for island holidays. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "The Exumas contain dazzling shallow-water sandbanks.",
    "places": [
      "Nassau",
      "Exuma",
      "Eleuthera",
      "Andros"
    ],
    "transport": "Domestic flights, ferries and licensed taxis",
    "food": "Vegetarian hotel dining; arrange meals on smaller islands",
    "shopping": "Nassau Straw Market",
    "souvenirs": "Woven crafts, local art",
    "tips": "Check marine weather and avoid wildlife interactions that harm animals.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "barbados": {
    "flight": "Est. 23–33 hrs",
    "flightNote": "Chennai to Bridgetown: 23–33 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "America/Barbados",
    "timeNote": "Time difference is calculated for Bridgetown against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Barbadian dollar (BBD)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "5–8 days",
    "season": "Dec–Apr",
    "months": [
      1,
      2,
      3,
      4,
      12
    ],
    "seasonNote": "Dry months suit beaches and heritage walks. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Harrison's Cave features dramatic limestone formations.",
    "places": [
      "Bridgetown",
      "Bathsheba",
      "Harrison's Cave",
      "Carlisle Bay"
    ],
    "transport": "Buses, licensed taxis and rental cars",
    "food": "Rice, peas and vegetables; arrange meat-free meals",
    "shopping": "Bridgetown markets and craft shops",
    "souvenirs": "Local crafts, spices",
    "tips": "Check sea conditions; Atlantic beaches can have strong surf.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "saintlucia": {
    "flight": "Est. 24–35 hrs",
    "flightNote": "Chennai to Castries: 24–35 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "America/St_Lucia",
    "timeNote": "Time difference is calculated for Castries against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "East Caribbean dollar (XCD)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "5–8 days",
    "season": "Dec–Apr",
    "months": [
      1,
      2,
      3,
      4,
      12
    ],
    "seasonNote": "Drier months suit outdoor and coastal trips. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "The twin Pitons are striking volcanic spires above the Caribbean.",
    "places": [
      "Pitons",
      "Soufrière",
      "Marigot Bay",
      "Pigeon Island"
    ],
    "transport": "Licensed taxis, boats and organised tours",
    "food": "Vegetarian Creole dishes; confirm preparation",
    "shopping": "Castries market",
    "souvenirs": "Cacao, spices, baskets",
    "tips": "Check hiking requirements and sea conditions.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "grenada": {
    "flight": "Est. 24–35 hrs",
    "flightNote": "Chennai to St George's: 24–35 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "America/Grenada",
    "timeNote": "Time difference is calculated for St George's against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "East Caribbean dollar (XCD)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "5–8 days",
    "season": "Dec–Apr",
    "months": [
      1,
      2,
      3,
      4,
      12
    ],
    "seasonNote": "Drier months suit beaches and rainforest outings. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Grenada is known for its nutmeg and spice-growing heritage.",
    "places": [
      "Grand Anse",
      "St George's",
      "Grand Etang",
      "Gouyave"
    ],
    "transport": "Licensed taxis, buses and boats",
    "food": "Vegetable stews, beans and rice; ask about fish ingredients",
    "shopping": "St George's market",
    "souvenirs": "Nutmeg, cocoa, spices",
    "tips": "Check customs rules before bringing spices home.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "trinidadandtobago": {
    "flight": "Est. 24–35 hrs",
    "flightNote": "Chennai to Port of Spain: 24–35 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "America/Port_of_Spain",
    "timeNote": "Time difference is calculated for Port of Spain against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Trinidad and Tobago dollar (TTD)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "6–9 days",
    "season": "Jan–May",
    "months": [
      1,
      2,
      3,
      4,
      5
    ],
    "seasonNote": "Drier months suit many outings; festival dates vary. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "The steelpan originated in Trinidad and Tobago.",
    "places": [
      "Port of Spain",
      "Tobago",
      "Caroni Swamp",
      "Maracas Bay"
    ],
    "transport": "Domestic flights, ferries and licensed transport",
    "food": "Doubles, dhal puri and vegetarian Indo-Caribbean meals",
    "shopping": "Local craft markets",
    "souvenirs": "Spices, cocoa, steelpan-themed crafts",
    "tips": "Check current advisories and confirm ferry schedules.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "frenchpolynesia": {
    "flight": "Est. 25–38 hrs",
    "flightNote": "Chennai to Papeete: 25–38 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Pacific/Tahiti",
    "timeNote": "Time difference is calculated for Papeete against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "CFP franc (XPF)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "8–12 days",
    "season": "May–Oct",
    "months": [
      5,
      6,
      7,
      8,
      9,
      10
    ],
    "seasonNote": "Drier months suit lagoon trips; island conditions vary. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Bora Bora's lagoon surrounds a volcanic island.",
    "places": [
      "Tahiti",
      "Moorea",
      "Bora Bora",
      "Rangiroa"
    ],
    "transport": "Domestic flights, ferries and resort boats",
    "food": "Vegetarian meals available by arrangement at resorts",
    "shopping": "Papeete market",
    "souvenirs": "Vanilla, locally made crafts, certified pearls",
    "tips": "Confirm resort transfers and marine weather before booking.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "india": {
    "flight": "Route dependent",
    "flightNote": "Chennai to Chennai: duration depends on your domestic route.",
    "timeZone": "Asia/Kolkata",
    "timeNote": "Time difference is calculated for Chennai against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Indian rupee (INR)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "7–14 days",
    "season": "Oct–Mar",
    "months": [
      1,
      2,
      3,
      10,
      11,
      12
    ],
    "seasonNote": "India's climate varies hugely; Himalayan and monsoon itineraries require different timing. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "India contains remarkable contrasts from Himalayan peaks to tropical backwaters.",
    "places": [
      "Rajasthan",
      "Kerala",
      "Tamil Nadu",
      "Himalayas"
    ],
    "transport": "Domestic flights, trains and licensed drivers",
    "food": "Extensive vegetarian and Jain options, with regional variation",
    "shopping": "Local artisan markets",
    "souvenirs": "Textiles, spices, handicrafts",
    "tips": "Plan region-specific seasons, permits and travel times.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "lesotho": {
    "flight": "Est. 17–25 hrs",
    "flightNote": "Chennai to Maseru: 17–25 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Africa/Maseru",
    "timeNote": "Time difference is calculated for Maseru against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Lesotho loti (LSL); South African rand also used",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "5–7 days",
    "season": "Oct–Apr",
    "months": [
      1,
      2,
      3,
      4,
      10,
      11,
      12
    ],
    "seasonNote": "Warmer months suit mountain routes; winter may bring snow. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Lesotho is a highland country entirely surrounded by South Africa.",
    "places": [
      "Maseru",
      "Maletsunyane Falls",
      "Sani Pass",
      "Thaba Bosiu"
    ],
    "transport": "Vetted drivers and mountain vehicles",
    "food": "Vegetables, grains and beans; arrange lodge meals",
    "shopping": "Maseru craft shops",
    "souvenirs": "Woven crafts, blankets",
    "tips": "Check mountain roads and border arrangements.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "liechtenstein": {
    "flight": "Est. 13–19 hrs",
    "flightNote": "Chennai to Vaduz: 13–19 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Europe/Vaduz",
    "timeNote": "Time difference is calculated for Vaduz against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Swiss franc (CHF)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "2–4 days",
    "season": "May–Sep",
    "months": [
      5,
      6,
      7,
      8,
      9
    ],
    "seasonNote": "Warmer months suit mountain walks. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Liechtenstein is one of Europe's smallest states.",
    "places": [
      "Vaduz",
      "Malbun",
      "Gutenberg Castle"
    ],
    "transport": "Buses from regional rail gateways",
    "food": "Vegetarian cafes and cheese dishes if suitable",
    "shopping": "Vaduz shops",
    "souvenirs": "Local crafts and stamps",
    "tips": "Confirm onward ground transfers from nearby airports.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "monaco": {
    "flight": "Est. 13–18 hrs",
    "flightNote": "Chennai to Monaco: 13–18 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Europe/Monaco",
    "timeNote": "Time difference is calculated for Monaco against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Euro (EUR)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "2–3 days",
    "season": "Apr–Jun / Sep–Oct",
    "months": [
      4,
      5,
      6,
      9,
      10
    ],
    "seasonNote": "Mild months suit coastal walks. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Monaco occupies a compact, steep Mediterranean coastline.",
    "places": [
      "Monaco-Ville",
      "Oceanographic Museum",
      "Monte Carlo"
    ],
    "transport": "Regional trains, buses and walking",
    "food": "Vegetarian Mediterranean cafes",
    "shopping": "Local boutiques",
    "souvenirs": "Local design gifts",
    "tips": "Budget for accommodation and check event dates.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "czechrepublic": {
    "flight": "Est. 11–16 hrs",
    "flightNote": "Chennai to Prague: 11–16 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Europe/Prague",
    "timeNote": "Time difference is calculated for Prague against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Czech koruna (CZK)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "5–7 days",
    "season": "Apr–Jun / Sep–Oct / Dec",
    "months": [
      4,
      5,
      6,
      9,
      10,
      12
    ],
    "seasonNote": "Spring and autumn suit heritage cities; winter has festive markets. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Prague's medieval astronomical clock is an elaborate public timepiece.",
    "places": [
      "Prague",
      "Český Krumlov",
      "Kutná Hora"
    ],
    "transport": "Trams, metro, rail and buses",
    "food": "Vegetarian cafes, potato dishes; check gravy",
    "shopping": "Prague craft shops",
    "souvenirs": "Bohemian glass from reputable sellers, wooden toys",
    "tips": "Buy transport tickets from official vendors.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "turkey": {
    "flight": "Est. 8–12 hrs",
    "flightNote": "Chennai to Istanbul: 8–12 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Europe/Istanbul",
    "timeNote": "Time difference is calculated for Istanbul against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Turkish lira (TRY)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "8–10 days",
    "season": "Apr–May / Sep–Oct",
    "months": [
      4,
      5,
      9,
      10
    ],
    "seasonNote": "Shoulder seasons suit Istanbul and Cappadocia; coast and mountains vary. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Cappadocia's fairy chimneys formed from volcanic rock shaped by erosion.",
    "places": [
      "Istanbul",
      "Cappadocia",
      "Pamukkale",
      "Ephesus"
    ],
    "transport": "Domestic flights, metro, ferries and intercity buses",
    "food": "Mercimek soup if meat-free, gözleme and vegetable meze",
    "shopping": "Grand Bazaar and spice market",
    "souvenirs": "Ceramics, towels, spices",
    "tips": "Check balloon weather and buy museum tickets from official channels.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "uae": {
    "flight": "Est. 4–5 hrs",
    "flightNote": "Chennai to Dubai: 4–5 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Asia/Dubai",
    "timeNote": "Time difference is calculated for Dubai against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "UAE dirham (AED)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "5–7 days",
    "season": "Nov–Mar",
    "months": [
      1,
      2,
      3,
      11,
      12
    ],
    "seasonNote": "Cooler months suit desert and outdoor activities. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "The Burj Khalifa rises above Dubai's cityscape as the world's tallest building.",
    "places": [
      "Dubai",
      "Abu Dhabi",
      "Sharjah",
      "desert reserves"
    ],
    "transport": "Metro, taxis and intercity buses",
    "food": "Extensive Indian vegetarian options, falafel and hummus",
    "shopping": "Gold Souk, Textile Souk and malls",
    "souvenirs": "Dates, perfumes, textiles",
    "tips": "Book major observation decks and check dress rules for mosques.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "uk": {
    "flight": "Est. 11–15 hrs",
    "flightNote": "Chennai to London: 11–15 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Europe/London",
    "timeNote": "Time difference is calculated for London against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Pound sterling (GBP)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "8–12 days",
    "season": "May–Sep",
    "months": [
      5,
      6,
      7,
      8,
      9
    ],
    "seasonNote": "Longer daylight makes summer popular; rain is possible year-round. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "London's Underground began operating in 1863.",
    "places": [
      "London",
      "Bath",
      "Edinburgh",
      "Lake District"
    ],
    "transport": "Rail, Tube, buses and coaches",
    "food": "Excellent vegetarian and Indian dining, plant-based pub options",
    "shopping": "Camden, Covent Garden and Edinburgh shops",
    "souvenirs": "Tea, biscuits, woollen goods",
    "tips": "Use contactless transit where accepted and book intercity rail early.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "usa": {
    "flight": "Est. 19–27 hrs",
    "flightNote": "Chennai to New York: 19–27 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "America/New_York",
    "timeNote": "Time difference is calculated for New York against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "US dollar (USD)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "10–14 days",
    "season": "Apr–Jun / Sep–Oct",
    "months": [
      4,
      5,
      6,
      9,
      10
    ],
    "seasonNote": "Shoulder seasons suit many city routes; regional climates vary widely. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Yellowstone contains extensive geothermal features including geysers.",
    "places": [
      "New York",
      "Washington DC",
      "Grand Canyon",
      "San Francisco"
    ],
    "transport": "Domestic flights, metro, trains and rental cars",
    "food": "Wide vegetarian and Indian dining options; rural choices vary",
    "shopping": "Local markets, outlet centres and design stores",
    "souvenirs": "Local food gifts, crafts, apparel",
    "tips": "Budget for tax and tips; check park reservations and distances.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "unitedstatesofamerica": {
    "flight": "Est. 19–27 hrs",
    "flightNote": "Chennai to New York: 19–27 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "America/New_York",
    "timeNote": "Time difference is calculated for New York against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "US dollar (USD)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "10–14 days",
    "season": "Apr–Jun / Sep–Oct",
    "months": [
      4,
      5,
      6,
      9,
      10
    ],
    "seasonNote": "Shoulder seasons suit many city routes; regional climates vary widely. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Yellowstone contains extensive geothermal features including geysers.",
    "places": [
      "New York",
      "Washington DC",
      "Grand Canyon",
      "San Francisco"
    ],
    "transport": "Domestic flights, metro, trains and rental cars",
    "food": "Wide vegetarian and Indian dining options; rural choices vary",
    "shopping": "Local markets, outlet centres and design stores",
    "souvenirs": "Local food gifts, crafts, apparel",
    "tips": "Budget for tax and tips; check park reservations and distances.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "republicofkorea": {
    "flight": "Est. 10–15 hrs",
    "flightNote": "Chennai to Seoul: 10–15 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Asia/Seoul",
    "timeNote": "Time difference is calculated for Seoul against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "South Korean won (KRW)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "6–9 days",
    "season": "Apr–May / Sep–Nov",
    "months": [
      4,
      5,
      9,
      10,
      11
    ],
    "seasonNote": "Spring blossoms and autumn foliage are especially attractive. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Jeju's volcanic landscapes include dramatic lava formations.",
    "places": [
      "Seoul",
      "Gyeongju",
      "Busan",
      "Jeju"
    ],
    "transport": "KTX trains, metro, buses and flights",
    "food": "Temple food, vegetarian bibimbap; confirm broth and kimchi ingredients",
    "shopping": "Insadong and Myeongdong",
    "souvenirs": "Skincare, ceramics, traditional paper",
    "tips": "Carry a Korean dietary card for fish and meat ingredients.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "koreasouth": {
    "flight": "Est. 10–15 hrs",
    "flightNote": "Chennai to Seoul: 10–15 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Asia/Seoul",
    "timeNote": "Time difference is calculated for Seoul against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "South Korean won (KRW)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "6–9 days",
    "season": "Apr–May / Sep–Nov",
    "months": [
      4,
      5,
      9,
      10,
      11
    ],
    "seasonNote": "Spring blossoms and autumn foliage are especially attractive. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Jeju's volcanic landscapes include dramatic lava formations.",
    "places": [
      "Seoul",
      "Gyeongju",
      "Busan",
      "Jeju"
    ],
    "transport": "KTX trains, metro, buses and flights",
    "food": "Temple food, vegetarian bibimbap; confirm broth and kimchi ingredients",
    "shopping": "Insadong and Myeongdong",
    "souvenirs": "Skincare, ceramics, traditional paper",
    "tips": "Carry a Korean dietary card for fish and meat ingredients.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "capeverde": {
    "flight": "Est. 18–26 hrs",
    "flightNote": "Chennai to Praia: 18–26 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Atlantic/Cape_Verde",
    "timeNote": "Time difference is calculated for Praia against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Cape Verdean escudo (CVE)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "6–9 days",
    "season": "Nov–Jun",
    "months": [
      1,
      2,
      3,
      4,
      5,
      6,
      11,
      12
    ],
    "seasonNote": "Drier months suit beaches and island walks; winds vary. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Fogo Island has a prominent volcanic cone and crater landscapes.",
    "places": [
      "Sal",
      "Boa Vista",
      "Santo Antão",
      "Fogo"
    ],
    "transport": "Inter-island flights, ferries and licensed drivers",
    "food": "Beans, vegetables and rice; arrange meat-free cachupa",
    "shopping": "Local craft markets",
    "souvenirs": "Coffee, woven goods",
    "tips": "Confirm island transfer schedules and trail conditions.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "bosniaherzegovina": {
    "flight": "Est. 13–19 hrs",
    "flightNote": "Chennai to Sarajevo: 13–19 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Europe/Sarajevo",
    "timeNote": "Time difference is calculated for Sarajevo against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Convertible mark (BAM)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "5–8 days",
    "season": "May–Sep",
    "months": [
      5,
      6,
      7,
      8,
      9
    ],
    "seasonNote": "Warm months suit heritage towns and national parks. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Mostar's reconstructed Old Bridge spans the Neretva River.",
    "places": [
      "Sarajevo",
      "Mostar",
      "Blagaj",
      "Una National Park"
    ],
    "transport": "Buses, trains and private drivers",
    "food": "Vegetable pita and bean dishes; check meat stock",
    "shopping": "Baščaršija bazaar",
    "souvenirs": "Copperware, coffee sets, textiles",
    "tips": "Stay on marked routes in rural areas and check local advisories.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "macedonia": {
    "flight": "Est. 12–18 hrs",
    "flightNote": "Chennai to Skopje: 12–18 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Europe/Skopje",
    "timeNote": "Time difference is calculated for Skopje against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Macedonian denar (MKD)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "5–7 days",
    "season": "May–Sep",
    "months": [
      5,
      6,
      7,
      8,
      9
    ],
    "seasonNote": "Warm months suit lake and countryside trips. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Lake Ohrid is an ancient lake with distinctive biodiversity.",
    "places": [
      "Skopje",
      "Ohrid",
      "Matka Canyon",
      "Bitola"
    ],
    "transport": "Buses and private drivers",
    "food": "Tavče gravče if meat-free, salads and vegetable dishes",
    "shopping": "Skopje Old Bazaar",
    "souvenirs": "Filigree from reputable sellers, pottery",
    "tips": "Check boat schedules and modest dress at monasteries.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "hongkongsar": {
    "flight": "Est. 6–10 hrs",
    "flightNote": "Chennai to Hong Kong: 6–10 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Asia/Hong_Kong",
    "timeNote": "Time difference is calculated for Hong Kong against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Hong Kong dollar (HKD)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "4–6 days",
    "season": "Oct–Dec / Mar–Apr",
    "months": [
      3,
      4,
      10,
      11,
      12
    ],
    "seasonNote": "Autumn usually offers comfortable city sightseeing. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "The Star Ferry offers a classic harbour crossing between city skylines.",
    "places": [
      "Victoria Peak",
      "Tsim Sha Tsui",
      "Lantau",
      "Central"
    ],
    "transport": "MTR, ferries, trams and buses",
    "food": "Indian eateries and Buddhist vegetarian restaurants; check stocks",
    "shopping": "Mong Kok and Sham Shui Po",
    "souvenirs": "Tea, stationery, local design gifts",
    "tips": "Use an Octopus card and check opening hours on public holidays.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "macausar": {
    "flight": "Est. 8–13 hrs",
    "flightNote": "Chennai to Macau: 8–13 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Asia/Macau",
    "timeNote": "Time difference is calculated for Macau against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Macanese pataca (MOP)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "2–4 days",
    "season": "Oct–Dec / Mar–Apr",
    "months": [
      3,
      4,
      10,
      11,
      12
    ],
    "seasonNote": "Cooler months suit heritage walks. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Macau's historic centre reflects centuries of Chinese and Portuguese contact.",
    "places": [
      "Senado Square",
      "Ruins of St Paul’s",
      "Taipa",
      "Coloane"
    ],
    "transport": "Buses, hotel shuttles and walking",
    "food": "Vegetarian Chinese and Indian options; plan ahead",
    "shopping": "Taipa Village and Senado Square",
    "souvenirs": "Almond cookies if suitable, local crafts",
    "tips": "Confirm ferry or bridge transfers and entry arrangements separately.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "bruneidarussalam": {
    "flight": "Est. 8–13 hrs",
    "flightNote": "Chennai to Bandar Seri Begawan: 8–13 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Asia/Brunei",
    "timeNote": "Time difference is calculated for Bandar Seri Begawan against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Brunei dollar (BND)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "3–5 days",
    "season": "Feb–Apr",
    "months": [
      2,
      3,
      4
    ],
    "seasonNote": "Drier months are useful for rainforest visits; rain is possible year-round. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Kampong Ayer is an extensive historic settlement built over water.",
    "places": [
      "Omar Ali Saifuddien Mosque",
      "Kampong Ayer",
      "Ulu Temburong"
    ],
    "transport": "Water taxis, licensed drivers and buses",
    "food": "Indian restaurants and vegetable rice dishes; check ingredients",
    "shopping": "Tamu Kianggeh and local craft centres",
    "souvenirs": "Textiles, woven crafts",
    "tips": "Check mosque visiting hours and local conduct rules.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  },
  "laopdr": {
    "flight": "Est. 8–13 hrs",
    "flightNote": "Chennai to Vientiane: 8–13 hours is a preliminary planning estimate, not a checked flight schedule. Connections, layovers and route availability can change the total journey time. Confirm actual flights for your dates.",
    "timeZone": "Asia/Vientiane",
    "timeNote": "Time difference is calculated for Vientiane against Chennai, including applicable daylight saving. Other regions may use different time zones.",
    "currency": "Lao kip (LAK)",
    "visa": "Check entry rules",
    "visaNote": "Current tourist entry requirements for ordinary Indian passports need confirmation before booking. Check transit rules and the destination authority as well.",
    "visaUrl": "https://www.iata.org/en/travel-centre/",
    "days": "5–8 days",
    "season": "Nov–Feb",
    "months": [
      1,
      2,
      11,
      12
    ],
    "seasonNote": "Cooler dry months suit the Mekong and waterfall excursions. Suggested travel months are editorial guidance, not a weather forecast.",
    "wow": "Luang Prabang blends Buddhist monasteries with historic architecture.",
    "places": [
      "Luang Prabang",
      "Kuang Si Falls",
      "Vang Vieng",
      "Vientiane"
    ],
    "transport": "Trains, buses, tuk-tuks and boats",
    "food": "Vegetable dishes, sticky rice and tofu; request no fish sauce",
    "shopping": "Luang Prabang night market",
    "souvenirs": "Handwoven textiles, coffee",
    "tips": "Check transport timetables and avoid handling unexploded objects in rural areas.",
    "reviewed": "pending — editorial planning draft; individual flight, tourism and entry facts still need verification",
    "sources": [
      {
        "label": "IATA Travel Centre — check current entry requirements",
        "url": "https://www.iata.org/en/travel-centre/"
      }
    ]
  }
}
const canonicalVisaKey=(value:string)=>value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'')
const visaAliases:Record<string,string>={turkey:'turkiye',czechrepublic:'czechia',uae:'unitedarabemirates',uk:'unitedkingdom',usa:'unitedstates',unitedstatesofamerica:'unitedstates',republicofkorea:'southkorea',koreasouth:'southkorea',capeverde:'caboverde'}
for(const [id,record] of Object.entries(globalEditorial)){
  if(encyclopedia[id])continue
  const match=candyVisaDirectory.find(entry=>{
    const a=canonicalVisaKey(entry.id),b=canonicalVisaKey(entry.name)
    return (visaAliases[a]||a)===(visaAliases[id]||id)||(visaAliases[b]||b)===(visaAliases[id]||id)
  })
  const guidance=match?.guidance
  const official=guidance?.sources?.[0]??match?.reference
  const sources=[...record.sources]
  if(guidance?.sources)for(const source of guidance.sources){
    if(!sources.some(item=>item.url===source.url))sources.push({label:source.label,url:source.url})
  }
  if(official&&!sources.some(item=>item.url===official.url))sources.push({label:official.label,url:official.url})
  const types=guidance?.visaTypes??[]
  const short=guidance?.gaps?.visaTypes?undefined:types.find(text=>text.length<=42)
  const dated=guidance?`Existing visa guide (${guidance.verifiedOn}; reconfirm before travel): ${[...types,guidance.overview].filter(Boolean).join(' ')} ${guidance.gaps?.visaTypes??''} `:''
  encyclopedia[id]={...record,
    visa:guidance?(short?`${short}*`:'See dated visa guide*'):record.visa,
    visaNote:dated+record.visaNote+(guidance?' *Dated guidance, not a live eligibility decision.':''),
    visaUrl:official?.url??record.visaUrl,
    sources
  }
}
