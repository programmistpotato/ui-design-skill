// Figures rounded from NASA's Saturn, ring and moon fact sheets.
// Distances are measured from Saturn's centre. Saturn's equatorial radius is 60,268 km.
export const SATURN_RADIUS_KM = 60268
export const SATURN_YEAR_DAYS = 10759.22
export const SATURN_DAY_HOURS = 10 + 33 / 60 + 38 / 3600

export type RingId = 'd' | 'c' | 'b' | 'cassini' | 'a' | 'encke' | 'f'

export interface Ring {
  id: RingId
  name: string
  inner: number // km
  outer: number // km
  note: string
}

export const rings: Ring[] = [
  { id: 'd', name: 'D ring', inner: 66900, outer: 74510, note: 'The faint innermost ring, just above the cloud tops. Cassini’s last orbits threaded the narrow gap inside it.' },
  { id: 'c', name: 'C ring', inner: 74658, outer: 92000, note: 'Darker and dustier than its neighbours, so thin in places that stars shine through it. Also called the Crepe ring.' },
  { id: 'b', name: 'B ring', inner: 92000, outer: 117580, note: 'The brightest and most massive ring, dense enough to block most of the sunlight that reaches it.' },
  { id: 'cassini', name: 'Cassini Division', inner: 117580, outer: 122170, note: 'A dark gap about 4,600 km wide that a small telescope can show. Giovanni Cassini spotted it in 1675.' },
  { id: 'a', name: 'A ring', inner: 122170, outer: 136775, note: 'The outer bright ring. Small moons orbiting inside it sweep clean gaps and raise waves at its edges.' },
  { id: 'encke', name: 'Encke Gap', inner: 133426, outer: 133752, note: 'A 325 km lane inside the A ring, kept open by the moon Pan, which is about 28 km across.' },
  { id: 'f', name: 'F ring', inner: 140030, outer: 140330, note: 'A narrow, braided ring held in place by two shepherd moons, Prometheus and Pandora.' },
]

export interface Moon {
  id: string
  name: string
  diameter: number // km
  orbit: string
  note: string
  tone: [string, string]
}

export const MOON_KM = 3474 // Earth's Moon, for scale

export const moons: Moon[] = [
  { id: 'titan', name: 'Titan', diameter: 5150, orbit: '15.9 days', note: 'Larger than the planet Mercury, wrapped in a thick nitrogen haze, with lakes of liquid methane. The Huygens probe landed here on 14 January 2005.', tone: ['#E8B25E', '#8A5A22'] },
  { id: 'rhea', name: 'Rhea', diameter: 1527, orbit: '4.5 days', note: 'Saturn’s second-largest moon, a cold, heavily cratered ball of ice and rock.', tone: ['#E4E1DA', '#8D8A84'] },
  { id: 'iapetus', name: 'Iapetus', diameter: 1469, orbit: '79.3 days', note: 'One hemisphere is as dark as coal and the other as bright as snow. A ridge up to 20 km high runs around its equator.', tone: ['#EFE9DD', '#3A2E25'] },
  { id: 'dione', name: 'Dione', diameter: 1123, orbit: '2.7 days', note: 'Bright ice cliffs hundreds of metres tall run across the side that trails in its orbit.', tone: ['#E9E7E2', '#96938D'] },
  { id: 'tethys', name: 'Tethys', diameter: 1062, orbit: '1.9 days', note: 'Almost pure water ice. Its crater Odysseus is about 450 km wide, close to half the moon’s width.', tone: ['#F1EFEA', '#A19E98'] },
  { id: 'enceladus', name: 'Enceladus', diameter: 504, orbit: '1.4 days', note: 'Jets of water ice spray from cracks at its south pole, fed by a salty ocean under the crust.', tone: ['#FFFFFF', '#A9C4D6'] },
  { id: 'mimas', name: 'Mimas', diameter: 396, orbit: '0.9 days', note: 'Its crater Herschel is about 139 km wide, roughly a third of the whole moon.', tone: ['#E6E3DE', '#8C8984'] },
]

export const facts = [
  { to: 10, decimals: 0, unit: 'h 33 min', label: 'One day on Saturn' },
  { to: 29.4, decimals: 1, unit: 'years', label: 'One trip around the Sun' },
  { to: 274, decimals: 0, unit: 'moons', label: 'Known moons, 2025 count' },
  { to: 0.69, decimals: 2, unit: 'g/cm³', label: 'Less dense than water' },
  { to: 80, decimals: 0, unit: 'min', label: 'For sunlight to arrive' },
]

export const cassini = [
  { date: '15 Oct 1997', title: 'Launch', text: 'Cassini and the Huygens probe leave Cape Canaveral on a seven-year route via Venus, Earth and Jupiter.' },
  { date: '1 Jul 2004', title: 'Arrival', text: 'The first spacecraft to orbit Saturn fires its engine for 96 minutes and is captured.' },
  { date: '14 Jan 2005', title: 'Huygens lands on Titan', text: 'The farthest landing ever made sends back pictures of rounded pebbles on a damp plain.' },
  { date: '2005', title: 'Jets on Enceladus', text: 'Plumes of ice grains rising from the south pole reveal liquid water below.' },
  { date: '2006', title: 'Lakes on Titan', text: 'Radar finds dark, smooth lakes of liquid methane near the north pole.' },
  { date: '26 Apr 2017', title: 'The Grand Finale', text: 'The first of 22 dives through the narrow gap between the cloud tops and the rings.' },
  { date: '15 Sep 2017', title: 'Into Saturn', text: 'Low on fuel, Cassini plunges into the atmosphere so it can never contaminate a moon.' },
]
