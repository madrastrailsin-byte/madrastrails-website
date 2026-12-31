import { searchVisaDestinations } from '@/lib/visa-guide'
import { editorialDestinations } from '@/app/candy-preview/destinations/CandyDestinationData'
import { candyCountryArt, candyCountryPhotos } from '@/app/candy-preview/destinations/CandyCountryArt'

export type DestinationCatalogEntry = {
  id: string
  name: string
  region: string
  vibe: string
  intro: string
  highlights: string[]
  image: string | null
}

const keyAliases: Record<string, string> = {
  turkey: 'turkiye',
  czechrepublic: 'czechia',
  uae: 'unitedarabemirates',
  uk: 'unitedkingdom',
  usa: 'unitedstates',
  unitedstatesofamerica: 'unitedstates',
  republicofkorea: 'southkorea',
  koreasouth: 'southkorea',
}

export function destinationKey(name: string): string {
  const normal = name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, '')
  return keyAliases[normal] ?? normal
}

// CANDY GLOBAL 100
export const globalExpansionDestinations: DestinationCatalogEntry[] = [
  {
    "id": "morocco",
    "name": "Morocco",
    "region": "Africa",
    "vibe": "Culture & discovery",
    "intro": "Discover Marrakech, Chefchaouen, Sahara Desert.",
    "highlights": [
      "Marrakech",
      "Chefchaouen",
      "Sahara Desert"
    ],
    "image": null
  },
  {
    "id": "tunisia",
    "name": "Tunisia",
    "region": "Africa",
    "vibe": "Culture & discovery",
    "intro": "Discover Carthage, Sidi Bou Said, El Jem.",
    "highlights": [
      "Carthage",
      "Sidi Bou Said",
      "El Jem"
    ],
    "image": null
  },
  {
    "id": "algeria",
    "name": "Algeria",
    "region": "Africa",
    "vibe": "Culture & discovery",
    "intro": "Discover Algiers, Timgad, Tassili n'Ajjer.",
    "highlights": [
      "Algiers",
      "Timgad",
      "Tassili n'Ajjer"
    ],
    "image": null
  },
  {
    "id": "namibia",
    "name": "Namibia",
    "region": "Africa",
    "vibe": "Culture & discovery",
    "intro": "Discover Sossusvlei, Etosha, Swakopmund.",
    "highlights": [
      "Sossusvlei",
      "Etosha",
      "Swakopmund"
    ],
    "image": null
  },
  {
    "id": "botswana",
    "name": "Botswana",
    "region": "Africa",
    "vibe": "Culture & discovery",
    "intro": "Discover Okavango Delta, Chobe, Makgadikgadi.",
    "highlights": [
      "Okavango Delta",
      "Chobe",
      "Makgadikgadi"
    ],
    "image": null
  },
  {
    "id": "zimbabwe",
    "name": "Zimbabwe",
    "region": "Africa",
    "vibe": "Culture & discovery",
    "intro": "Discover Victoria Falls, Hwange, Great Zimbabwe.",
    "highlights": [
      "Victoria Falls",
      "Hwange",
      "Great Zimbabwe"
    ],
    "image": null
  },
  {
    "id": "zambia",
    "name": "Zambia",
    "region": "Africa",
    "vibe": "Culture & discovery",
    "intro": "Discover Victoria Falls, South Luangwa, Lower Zambezi.",
    "highlights": [
      "Victoria Falls",
      "South Luangwa",
      "Lower Zambezi"
    ],
    "image": null
  },
  {
    "id": "rwanda",
    "name": "Rwanda",
    "region": "Africa",
    "vibe": "Culture & discovery",
    "intro": "Discover Kigali, Volcanoes National Park, Lake Kivu.",
    "highlights": [
      "Kigali",
      "Volcanoes National Park",
      "Lake Kivu"
    ],
    "image": null
  },
  {
    "id": "uganda",
    "name": "Uganda",
    "region": "Africa",
    "vibe": "Culture & discovery",
    "intro": "Discover Bwindi, Queen Elizabeth National Park, Jinja.",
    "highlights": [
      "Bwindi",
      "Queen Elizabeth National Park",
      "Jinja"
    ],
    "image": null
  },
  {
    "id": "madagascar",
    "name": "Madagascar",
    "region": "Africa",
    "vibe": "Culture & discovery",
    "intro": "Discover Avenue of the Baobabs, Andasibe, Nosy Be.",
    "highlights": [
      "Avenue of the Baobabs",
      "Andasibe",
      "Nosy Be"
    ],
    "image": null
  },
  {
    "id": "mozambique",
    "name": "Mozambique",
    "region": "Africa",
    "vibe": "Culture & discovery",
    "intro": "Discover Bazaruto, Tofo, Maputo.",
    "highlights": [
      "Bazaruto",
      "Tofo",
      "Maputo"
    ],
    "image": null
  },
  {
    "id": "ghana",
    "name": "Ghana",
    "region": "Africa",
    "vibe": "Culture & discovery",
    "intro": "Discover Accra, Cape Coast, Kakum.",
    "highlights": [
      "Accra",
      "Cape Coast",
      "Kakum"
    ],
    "image": null
  },
  {
    "id": "senegal",
    "name": "Senegal",
    "region": "Africa",
    "vibe": "Culture & discovery",
    "intro": "Discover Dakar, Goree Island, Saint-Louis.",
    "highlights": [
      "Dakar",
      "Goree Island",
      "Saint-Louis"
    ],
    "image": null
  },
  {
    "id": "ethiopia",
    "name": "Ethiopia",
    "region": "Africa",
    "vibe": "Culture & discovery",
    "intro": "Discover Lalibela, Gondar, Simien Mountains.",
    "highlights": [
      "Lalibela",
      "Gondar",
      "Simien Mountains"
    ],
    "image": null
  },
  {
    "id": "seychelles",
    "name": "Seychelles",
    "region": "Africa",
    "vibe": "Culture & discovery",
    "intro": "Discover Mahe, Praslin, La Digue.",
    "highlights": [
      "Mahe",
      "Praslin",
      "La Digue"
    ],
    "image": null
  },
  {
    "id": "caboverde",
    "name": "Cabo Verde",
    "region": "Africa",
    "vibe": "Culture & discovery",
    "intro": "Discover Sal, Boa Vista, Santo Antao.",
    "highlights": [
      "Sal",
      "Boa Vista",
      "Santo Antao"
    ],
    "image": null
  },
  {
    "id": "colombia",
    "name": "Colombia",
    "region": "South America",
    "vibe": "Culture & discovery",
    "intro": "Discover Cartagena, Medellin, Coffee Region.",
    "highlights": [
      "Cartagena",
      "Medellin",
      "Coffee Region"
    ],
    "image": null
  },
  {
    "id": "ecuador",
    "name": "Ecuador",
    "region": "South America",
    "vibe": "Culture & discovery",
    "intro": "Discover Quito, Galapagos Islands, Cuenca.",
    "highlights": [
      "Quito",
      "Galapagos Islands",
      "Cuenca"
    ],
    "image": null
  },
  {
    "id": "bolivia",
    "name": "Bolivia",
    "region": "South America",
    "vibe": "Culture & discovery",
    "intro": "Discover Salar de Uyuni, La Paz, Lake Titicaca.",
    "highlights": [
      "Salar de Uyuni",
      "La Paz",
      "Lake Titicaca"
    ],
    "image": null
  },
  {
    "id": "uruguay",
    "name": "Uruguay",
    "region": "South America",
    "vibe": "Culture & discovery",
    "intro": "Discover Montevideo, Punta del Este, Colonia.",
    "highlights": [
      "Montevideo",
      "Punta del Este",
      "Colonia"
    ],
    "image": null
  },
  {
    "id": "paraguay",
    "name": "Paraguay",
    "region": "South America",
    "vibe": "Culture & discovery",
    "intro": "Discover Asuncion, Jesuit Missions, Ybycui.",
    "highlights": [
      "Asuncion",
      "Jesuit Missions",
      "Ybycui"
    ],
    "image": null
  },
  {
    "id": "costarica",
    "name": "Costa Rica",
    "region": "Central America",
    "vibe": "Culture & discovery",
    "intro": "Discover Arenal, Monteverde, Manuel Antonio.",
    "highlights": [
      "Arenal",
      "Monteverde",
      "Manuel Antonio"
    ],
    "image": null
  },
  {
    "id": "panama",
    "name": "Panama",
    "region": "Central America",
    "vibe": "Culture & discovery",
    "intro": "Discover Panama Canal, Casco Viejo, Bocas del Toro.",
    "highlights": [
      "Panama Canal",
      "Casco Viejo",
      "Bocas del Toro"
    ],
    "image": null
  },
  {
    "id": "guatemala",
    "name": "Guatemala",
    "region": "Central America",
    "vibe": "Culture & discovery",
    "intro": "Discover Antigua, Lake Atitlan, Tikal.",
    "highlights": [
      "Antigua",
      "Lake Atitlan",
      "Tikal"
    ],
    "image": null
  },
  {
    "id": "belize",
    "name": "Belize",
    "region": "Central America",
    "vibe": "Culture & discovery",
    "intro": "Discover Great Blue Hole, Caye Caulker, Xunantunich.",
    "highlights": [
      "Great Blue Hole",
      "Caye Caulker",
      "Xunantunich"
    ],
    "image": null
  },
  {
    "id": "nicaragua",
    "name": "Nicaragua",
    "region": "Central America",
    "vibe": "Culture & discovery",
    "intro": "Discover Granada, Ometepe, Leon.",
    "highlights": [
      "Granada",
      "Ometepe",
      "Leon"
    ],
    "image": null
  },
  {
    "id": "elsalvador",
    "name": "El Salvador",
    "region": "Central America",
    "vibe": "Culture & discovery",
    "intro": "Discover Ruta de las Flores, Suchitoto, Santa Ana.",
    "highlights": [
      "Ruta de las Flores",
      "Suchitoto",
      "Santa Ana"
    ],
    "image": null
  },
  {
    "id": "honduras",
    "name": "Honduras",
    "region": "Central America",
    "vibe": "Culture & discovery",
    "intro": "Discover Roatan, Copan, Utila.",
    "highlights": [
      "Roatan",
      "Copan",
      "Utila"
    ],
    "image": null
  },
  {
    "id": "cuba",
    "name": "Cuba",
    "region": "Caribbean",
    "vibe": "Culture & discovery",
    "intro": "Discover Havana, Trinidad, Vinales.",
    "highlights": [
      "Havana",
      "Trinidad",
      "Vinales"
    ],
    "image": null
  },
  {
    "id": "jamaica",
    "name": "Jamaica",
    "region": "Caribbean",
    "vibe": "Culture & discovery",
    "intro": "Discover Montego Bay, Negril, Blue Mountains.",
    "highlights": [
      "Montego Bay",
      "Negril",
      "Blue Mountains"
    ],
    "image": null
  },
  {
    "id": "dominicanrepublic",
    "name": "Dominican Republic",
    "region": "Caribbean",
    "vibe": "Culture & discovery",
    "intro": "Discover Punta Cana, Santo Domingo, Samana.",
    "highlights": [
      "Punta Cana",
      "Santo Domingo",
      "Samana"
    ],
    "image": null
  },
  {
    "id": "bahamas",
    "name": "Bahamas",
    "region": "Caribbean",
    "vibe": "Culture & discovery",
    "intro": "Discover Nassau, Exuma, Eleuthera.",
    "highlights": [
      "Nassau",
      "Exuma",
      "Eleuthera"
    ],
    "image": null
  },
  {
    "id": "barbados",
    "name": "Barbados",
    "region": "Caribbean",
    "vibe": "Culture & discovery",
    "intro": "Discover Bridgetown, Bathsheba, Harrison's Cave.",
    "highlights": [
      "Bridgetown",
      "Bathsheba",
      "Harrison's Cave"
    ],
    "image": null
  },
  {
    "id": "saintlucia",
    "name": "Saint Lucia",
    "region": "Caribbean",
    "vibe": "Culture & discovery",
    "intro": "Discover Pitons, Soufriere, Marigot Bay.",
    "highlights": [
      "Pitons",
      "Soufriere",
      "Marigot Bay"
    ],
    "image": null
  },
  {
    "id": "grenada",
    "name": "Grenada",
    "region": "Caribbean",
    "vibe": "Culture & discovery",
    "intro": "Discover Grand Anse, St George's, Grand Etang.",
    "highlights": [
      "Grand Anse",
      "St George's",
      "Grand Etang"
    ],
    "image": null
  },
  {
    "id": "trinidadandtobago",
    "name": "Trinidad and Tobago",
    "region": "Caribbean",
    "vibe": "Culture & discovery",
    "intro": "Discover Port of Spain, Tobago, Caroni Swamp.",
    "highlights": [
      "Port of Spain",
      "Tobago",
      "Caroni Swamp"
    ],
    "image": null
  },
  {
    "id": "fiji",
    "name": "Fiji",
    "region": "Oceania",
    "vibe": "Culture & discovery",
    "intro": "Discover Mamanuca Islands, Yasawa Islands, Coral Coast.",
    "highlights": [
      "Mamanuca Islands",
      "Yasawa Islands",
      "Coral Coast"
    ],
    "image": null
  },
  {
    "id": "samoa",
    "name": "Samoa",
    "region": "Oceania",
    "vibe": "Culture & discovery",
    "intro": "Discover Apia, To Sua Ocean Trench, Savaii.",
    "highlights": [
      "Apia",
      "To Sua Ocean Trench",
      "Savaii"
    ],
    "image": null
  },
  {
    "id": "vanuatu",
    "name": "Vanuatu",
    "region": "Oceania",
    "vibe": "Culture & discovery",
    "intro": "Discover Efate, Tanna, Espiritu Santo.",
    "highlights": [
      "Efate",
      "Tanna",
      "Espiritu Santo"
    ],
    "image": null
  },
  {
    "id": "tonga",
    "name": "Tonga",
    "region": "Oceania",
    "vibe": "Culture & discovery",
    "intro": "Discover Tongatapu, Vavau, Haapai.",
    "highlights": [
      "Tongatapu",
      "Vavau",
      "Haapai"
    ],
    "image": null
  },
  {
    "id": "palau",
    "name": "Palau",
    "region": "Oceania",
    "vibe": "Culture & discovery",
    "intro": "Discover Rock Islands, Jellyfish Lake, Koror.",
    "highlights": [
      "Rock Islands",
      "Jellyfish Lake",
      "Koror"
    ],
    "image": null
  },
  {
    "id": "mongolia",
    "name": "Mongolia",
    "region": "Asia",
    "vibe": "Culture & discovery",
    "intro": "Discover Gobi Desert, Terelj, Khuvsgul Lake.",
    "highlights": [
      "Gobi Desert",
      "Terelj",
      "Khuvsgul Lake"
    ],
    "image": null
  },
  {
    "id": "kyrgyzstan",
    "name": "Kyrgyzstan",
    "region": "Asia",
    "vibe": "Culture & discovery",
    "intro": "Discover Issyk-Kul, Ala Archa, Song-Kul.",
    "highlights": [
      "Issyk-Kul",
      "Ala Archa",
      "Song-Kul"
    ],
    "image": null
  },
  {
    "id": "tajikistan",
    "name": "Tajikistan",
    "region": "Asia",
    "vibe": "Culture & discovery",
    "intro": "Discover Pamir Mountains, Dushanbe, Fann Mountains.",
    "highlights": [
      "Pamir Mountains",
      "Dushanbe",
      "Fann Mountains"
    ],
    "image": null
  },
  {
    "id": "laos",
    "name": "Laos",
    "region": "Asia",
    "vibe": "Culture & discovery",
    "intro": "Discover Luang Prabang, Vang Vieng, Vientiane.",
    "highlights": [
      "Luang Prabang",
      "Vang Vieng",
      "Vientiane"
    ],
    "image": null
  },
  {
    "id": "brunei",
    "name": "Brunei",
    "region": "Asia",
    "vibe": "Culture & discovery",
    "intro": "Discover Bandar Seri Begawan, Ulu Temburong, Kampong Ayer.",
    "highlights": [
      "Bandar Seri Begawan",
      "Ulu Temburong",
      "Kampong Ayer"
    ],
    "image": null
  },
  {
    "id": "timorleste",
    "name": "Timor-Leste",
    "region": "Asia",
    "vibe": "Culture & discovery",
    "intro": "Discover Dili, Atauro Island, Mount Ramelau.",
    "highlights": [
      "Dili",
      "Atauro Island",
      "Mount Ramelau"
    ],
    "image": null
  },
  {
    "id": "armenia",
    "name": "Armenia",
    "region": "Asia",
    "vibe": "Culture & discovery",
    "intro": "Discover Yerevan, Lake Sevan, Tatev.",
    "highlights": [
      "Yerevan",
      "Lake Sevan",
      "Tatev"
    ],
    "image": null
  },
  {
    "id": "albania",
    "name": "Albania",
    "region": "Europe",
    "vibe": "Culture & discovery",
    "intro": "Discover Berat, Albanian Riviera, Theth.",
    "highlights": [
      "Berat",
      "Albanian Riviera",
      "Theth"
    ],
    "image": null
  },
  {
    "id": "montenegro",
    "name": "Montenegro",
    "region": "Europe",
    "vibe": "Culture & discovery",
    "intro": "Discover Kotor, Budva, Durmitor.",
    "highlights": [
      "Kotor",
      "Budva",
      "Durmitor"
    ],
    "image": null
  },
  {
    "id": "bosniaandherzegovina",
    "name": "Bosnia and Herzegovina",
    "region": "Europe",
    "vibe": "Culture & discovery",
    "intro": "Discover Sarajevo, Mostar, Una National Park.",
    "highlights": [
      "Sarajevo",
      "Mostar",
      "Una National Park"
    ],
    "image": null
  },
  {
    "id": "northmacedonia",
    "name": "North Macedonia",
    "region": "Europe",
    "vibe": "Culture & discovery",
    "intro": "Discover Ohrid, Skopje, Matka Canyon.",
    "highlights": [
      "Ohrid",
      "Skopje",
      "Matka Canyon"
    ],
    "image": null
  },
  {
    "id": "serbia",
    "name": "Serbia",
    "region": "Europe",
    "vibe": "Culture & discovery",
    "intro": "Discover Belgrade, Novi Sad, Tara National Park.",
    "highlights": [
      "Belgrade",
      "Novi Sad",
      "Tara National Park"
    ],
    "image": null
  },
  {
    "id": "moldova",
    "name": "Moldova",
    "region": "Europe",
    "vibe": "Culture & discovery",
    "intro": "Discover Chisinau, Orheiul Vechi, Soroca.",
    "highlights": [
      "Chisinau",
      "Orheiul Vechi",
      "Soroca"
    ],
    "image": null
  },
  {
    "id": "malawi",
    "name": "Malawi",
    "region": "Africa",
    "vibe": "Culture & discovery",
    "intro": "Discover Lake Malawi, Liwonde, Mount Mulanje.",
    "highlights": [
      "Lake Malawi",
      "Liwonde",
      "Mount Mulanje"
    ],
    "image": null
  },
  {
    "id": "benin",
    "name": "Benin",
    "region": "Africa",
    "vibe": "Culture & discovery",
    "intro": "Discover Ouidah, Abomey, Ganvie.",
    "highlights": [
      "Ouidah",
      "Abomey",
      "Ganvie"
    ],
    "image": null
  },
  {
    "id": "gabon",
    "name": "Gabon",
    "region": "Africa",
    "vibe": "Culture & discovery",
    "intro": "Discover Loango, Lope, Libreville.",
    "highlights": [
      "Loango",
      "Lope",
      "Libreville"
    ],
    "image": null
  },
  {
    "id": "guyana",
    "name": "Guyana",
    "region": "South America",
    "vibe": "Culture & discovery",
    "intro": "Discover Kaieteur Falls, Georgetown, Iwokrama.",
    "highlights": [
      "Kaieteur Falls",
      "Georgetown",
      "Iwokrama"
    ],
    "image": null
  },
  {
    "id": "suriname",
    "name": "Suriname",
    "region": "South America",
    "vibe": "Culture & discovery",
    "intro": "Discover Paramaribo, Brownsberg, Central Suriname Nature Reserve.",
    "highlights": [
      "Paramaribo",
      "Brownsberg",
      "Central Suriname Nature Reserve"
    ],
    "image": null
  },
  {
    "id": "papuanewguinea",
    "name": "Papua New Guinea",
    "region": "Oceania",
    "vibe": "Culture & discovery",
    "intro": "Discover Port Moresby, Sepik River, Mount Hagen.",
    "highlights": [
      "Port Moresby",
      "Sepik River",
      "Mount Hagen"
    ],
    "image": null
  }
]


// CANDY 03D / COUNTRY PHOTO MAP
export const candyCountryPhotoMap: Record<string,string> = {
  "argentina": "/images/destinations/americas/argentina.webp",
  "australia": "/images/destinations/australia/australia.webp",
  "austria": "/images/destinations/austria/tyrol-alpine-valley.webp",
  "belgium": "/images/destinations/europe/belgium.webp",
  "bhutan": "/images/destinations/bhutan/bhutan-tigers-nest-hero.webp",
  "brazil": "/images/destinations/americas/brazil.webp",
  "cambodia": "/images/destinations/asia/cambodia.webp",
  "canada": "/images/destinations/canada/canada-moraine-lake-hero.webp",
  "chile": "/images/destinations/americas/chile.webp",
  "china": "/images/destinations/asia/china.webp",
  "costarica": "/images/destinations/americas/costa-rica.webp",
  "croatia": "/images/destinations/europe/croatia.webp",
  "czechia": "/images/destinations/europe/czech-republic.webp",
  "czechrepublic": "/images/destinations/europe/czech-republic.webp",
  "denmark": "/images/destinations/europe/denmark.webp",
  "ecuador": "/images/destinations/americas/ecuador.webp",
  "fiji": "/images/destinations/coastal/fiji.webp",
  "finland": "/images/destinations/finland/lapland-winter-landscape.webp",
  "georgia": "/images/destinations/georgia/gergeti-church-mount-kazbek.webp",
  "germany": "/images/destinations/europe/germany.webp",
  "greece": "/images/destinations/greece/greece-mykonos-hero.webp",
  "hongkong": "/images/destinations/asia/hong-kong.webp",
  "hungary": "/images/destinations/europe/hungary.webp",
  "iceland": "/images/destinations/europe/iceland.webp",
  "indonesia": "/images/destinations/asia/indonesia.webp",
  "ireland": "/images/destinations/europe/ireland.webp",
  "italy": "/images/destinations/italy/italy-amalfi-coast-optimized.webp",
  "japan": "/images/destinations/japan/japan-mount-fuji-sunrise.webp",
  "jordan": "/images/candy-journeys/jordan-petra.jpg",
  "kenya": "/images/destinations/africa/kenya.webp",
  "koreasouth": "/images/destinations/south-korea/gyeongju-bulguksa-temple.webp",
  "laos": "/images/destinations/laos/laos-waterfalls.webp",
  "malaysia": "/images/destinations/asia/malaysia.webp",
  "mauritius": "/images/destinations/coastal/mauritius.webp",
  "mexico": "/images/destinations/americas/mexico.webp",
  "morocco": "/images/destinations/africa/morocco.webp",
  "namibia": "/images/destinations/africa/namibia.webp",
  "nepal": "/images/destinations/asia/nepal.webp",
  "netherlands": "/images/destinations/europe/netherlands.webp",
  "newzealand": "/images/destinations/new-zealand/rotorua-geothermal-landscape.webp",
  "norway": "/images/destinations/europe/norway.webp",
  "oman": "/images/destinations/middle-east/oman.webp",
  "peru": "/images/destinations/americas/peru.webp",
  "philippines": "/images/destinations/asia/philippines.webp",
  "poland": "/images/destinations/europe/poland.webp",
  "portugal": "/images/destinations/europe/portugal.webp",
  "qatar": "/images/destinations/middle-east/qatar.jpg",
  "republicofkorea": "/images/destinations/south-korea/gyeongju-bulguksa-temple.webp",
  "saudiarabia": "/images/destinations/middle-east/saudi-arabia.webp",
  "seychelles": "/images/destinations/seychelles/seychelles-anse-source-dargent.jpg",
  "southafrica": "/images/destinations/africa/south-africa.webp",
  "southkorea": "/images/destinations/south-korea/gyeongju-bulguksa-temple.webp",
  "spain": "/images/destinations/europe/spain.webp",
  "srilanka": "/images/destinations/sri-lanka/yala-sri-lankan-leopard.webp",
  "sweden": "/images/destinations/europe/sweden.webp",
  "taiwan": "/images/destinations/asia/taiwan.webp",
  "tanzania": "/images/destinations/africa/tanzania.webp",
  "thailand": "/images/destinations/asia/thailand.webp",
  "turkey": "/images/destinations/turkiye/turkey.webp",
  "turkiye": "/images/destinations/turkiye/turkey.webp",
  "uae": "/images/destinations/uae/dubai.webp",
  "uk": "/images/destinations/europe/united-kingdom.webp",
  "unitedarabemirates": "/images/destinations/uae/dubai.webp",
  "unitedkingdom": "/images/destinations/europe/united-kingdom.webp",
  "unitedstates": "/images/destinations/americas/united-states.webp",
  "unitedstatesofamerica": "/images/destinations/americas/united-states.webp",
  "usa": "/images/destinations/americas/united-states.webp",
  "uzbekistan": "/images/destinations/asia/uzbekistan.webp",
  "vietnam": "/images/destinations/vietnam/vietnam-ha-long-bay-hero.webp"
}
// END CANDY 03D / COUNTRY PHOTO MAP

export function getPublishedDestinations(): DestinationCatalogEntry[] {
  const countries = searchVisaDestinations('').destinations
  const editorial = new Map(editorialDestinations.map(item => [destinationKey(item.name), item]))
  const all = new Map<string, DestinationCatalogEntry>()

  // The established country directory supplies available names. No legacy UI is imported.
  for (const country of countries) {
    const id = destinationKey(country.name)
    const extra = editorial.get(id)
    all.set(id, {
      id,
      name: country.name,
      region: extra?.region ?? 'Other destinations',
      vibe: extra?.vibe ?? 'Travel inspiration',
      intro: extra?.intro ?? '',
      highlights: extra?.highlights ?? [],
      image: extra?.image ?? null,
    })
  }

  // The homepage's three featured destinations always have a direct, complete guide.
  for (const name of ['Egypt', 'Indonesia', 'Kenya']) {
    const id = destinationKey(name)
    const extra = editorial.get(id)
    if (extra && !all.has(id)) all.set(id, { id, ...extra })
  }

  let addedCountries = 0
  for (const country of globalExpansionDestinations) {
    const id = destinationKey(country.name)
    if (all.has(id)) continue
    all.set(id, { ...country, id })
    addedCountries++
    if (addedCountries >= 40) break
  }

  return Array.from(all.values())
    .sort((a, b) => a.name.localeCompare(b.name))
    .map(item => ({
      ...item,
      image: item.id === 'egypt' ? item.image : (candyCountryPhotoMap[item.id] ?? item.image),
    }))
}

export function getDestinationImages(item: DestinationCatalogEntry): string[] {
  const candidates = [
    item.image,
    candyCountryPhotos[item.id],
    candyCountryArt[item.id],
  ].filter((src): src is string => Boolean(src))
  return Array.from(new Set(candidates))
}
