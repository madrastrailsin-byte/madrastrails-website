type Collection = {
  slug: string
  title: [string, string]
  intro: string
  places: [name: string, note: string][]
}

export const collections = [
  {
    slug: 'passport-and-go', title: ['Passport', '& Go!'],
    intro: 'Pack a small bag and leave room in the day for a change of plan.',
    places: [
      ['Maldives', 'Leave your shoes at the jetty. Take a mask and fins out to the house reef, then follow the shade back to your hammock.'],
      ['Sri Lanka', 'Ride the coast south to Galle. Inside the fort, linger over a cinnamon tea before walking the ramparts at sunset.'],
      ['Thailand', 'Take the river ferry through Bangkok and follow the scent of grilled satay into the evening markets.'],
    ],
  },
  {
    slug: 'beyond-the-ordinary', title: ['Beyond the', 'Ordinary'],
    intro: 'Take the long road through terraced hills, quiet valleys and mountain villages.',
    places: [
      ['Bali', 'Walk the paths between rice terraces outside Ubud in the cool of the morning. Save the afternoon for a village woodcarving workshop.'],
      ['Bhutan', 'Follow a forest trail in the Phobjikha Valley, past prayer flags and farmhouses, to the wide sweep of the marsh below.'],
      ['Georgia', 'Head into the Caucasus for a walk above Stepantsminda. Watch the clouds part around Gergeti Trinity Church.'],
    ],
  },
  {
    slug: 'festive-edit', title: ['The Festive', 'Edit'],
    intro: 'Follow the glow of lanterns into streets filled with music, colour and good things to eat.',
    places: [
      ['Italy', 'Wander the wooden stalls of Bolzano’s Christmas market. Warm up with roasted chestnuts and take home a hand-painted ornament.'],
      ['Vietnam', 'Spend a lantern-lit evening beside the river in Hội An. Find a courtyard table and share a bowl of cao lầu.'],
      ['Singapore + Malaysia', 'Explore Singapore’s Little India under the Deepavali lights, then seek out family-run sweet shops in Kuala Lumpur’s Brickfields.'],
    ],
  },
  {
    slug: 'once-in-a-lifetime', title: ['Once in a', 'Lifetime'],
    intro: 'A handful of mornings worth setting an alarm for, from the Mara to Cappadocia.',
    places: [
      ['Kenya', 'Watch the first light reach the Mara on a dawn game drive. Pause at the riverbank and listen for hippos in the shallows.'],
      ['Türkiye', 'See the folded valleys of Cappadocia from a sunrise balloon when the wind allows, or watch the launches from a ridge above Göreme.'],
      ['Egypt', 'Cross the Nile to Luxor’s west bank early in the day, when the rising sun turns the cliffs behind Hatshepsut’s temple gold.'],
    ],
  },
  {
    slug: 'chasing-seasons', title: ['Chasing', 'Seasons'],
    intro: 'Pick a colour for your next escape, from blossom pink to the deep gold of autumn.',
    places: [
      ['Japan', 'Walk Kyoto’s canals under spring blossoms, or come back in autumn for the maples reflected in the temple ponds.'],
      ['Britain', 'Follow the footpaths of the Lake District in summer, with long daylight hours and lakeside walks.'],
      ['Switzerland', 'Ride the train into the Engadine in autumn to see golden larches against snowy peaks. Stop for a lakeside walk near Sils.'],
      ['Finland', 'Explore snowy Lapland and watch for the Northern Lights on clear winter nights.'],
    ],
  },
  {
    slug: 'family-adventures', title: ['Little Feet,', 'Big Adventures'],
    intro: 'Short walks, curious creatures and plenty of time for little explorers to lead the way.',
    places: [
      ['Australia + New Zealand', 'Look for tiny penguins at dusk on Phillip Island, then count the stars together under the southern skies of Lake Tekapo.'],
      ['Singapore + Malaysia', 'Make a game of spotting orchids at Singapore’s Gardens by the Bay before riding the funicular up Penang Hill.'],
      ['Mauritius', 'Take a glass-bottom boat across the lagoon at Blue Bay. Let the children sketch the fish they spot in a pocket travel journal.'],
    ],
  },
] as const satisfies readonly Collection[]

export type HolidaySlug = typeof collections[number]['slug']
