export type PlaceId = 'emergency' | 'main' | 'outpatient' | 'maternity' | 'imaging' | 'parking'

export interface Place {
  id: PlaceId
  name: string
  short: string
  entrance: string
  hours: string
  note: string
}

export const places: Place[] = [
  { id: 'emergency', name: 'Emergency Department', short: 'Emergency', entrance: 'Entrance E, Harbour Road', hours: 'Open 24 hours', note: 'Walk-in entrance beside the ambulance bay. Drop-off for 10 minutes outside the doors.' },
  { id: 'main', name: 'Main Hospital', short: 'Main building', entrance: 'Entrance A, Calder Avenue', hours: 'Reception 07:00–21:00', note: 'Wards, cardiology, neurology and oncology. Lifts to every floor are past the café.' },
  { id: 'outpatient', name: 'Outpatient Clinics', short: 'Clinics', entrance: 'Entrance C, through the garden', hours: 'Mon–Sat 08:00–18:00', note: 'Orthopaedics, dermatology, eye clinic and physiotherapy. Check in at the kiosks.' },
  { id: 'maternity', name: 'Maternity and Children’s', short: 'Maternity', entrance: 'Entrance M, Calder Avenue', hours: 'Open 24 hours', note: 'Maternity unit, birth centre and children’s ward. One partner can stay overnight.' },
  { id: 'imaging', name: 'Imaging Centre', short: 'Imaging', entrance: 'Entrance I, from the main corridor', hours: 'Mon–Fri 07:30–20:00', note: 'X-ray, CT and MRI. Bring your referral letter and arrive 15 minutes early.' },
  { id: 'parking', name: 'Visitor parking P1', short: 'Parking', entrance: 'Calder Avenue, 412 spaces', hours: 'First 30 minutes free', note: 'Blue badge spaces on level 0 next to the lifts. Pay at the machines or in the app.' },
]

export interface Department {
  name: string
  place: PlaceId
  floor: string
  phone: string
}

export const departments: Department[] = [
  { name: 'Cardiology', place: 'main', floor: 'Floor 3', phone: '0141 496 0321' },
  { name: 'Dermatology', place: 'outpatient', floor: 'Floor 2', phone: '0141 496 0412' },
  { name: 'Eye clinic', place: 'outpatient', floor: 'Floor 2', phone: '0141 496 0418' },
  { name: 'Maternity', place: 'maternity', floor: 'Floor 1', phone: '0141 496 0150' },
  { name: 'Neurology', place: 'main', floor: 'Floor 3', phone: '0141 496 0337' },
  { name: 'Oncology', place: 'main', floor: 'Floor 4', phone: '0141 496 0344' },
  { name: 'Orthopaedics', place: 'outpatient', floor: 'Floor 1', phone: '0141 496 0405' },
  { name: 'Paediatrics', place: 'maternity', floor: 'Floor 2', phone: '0141 496 0162' },
  { name: 'Physiotherapy', place: 'outpatient', floor: 'Ground floor', phone: '0141 496 0401' },
  { name: 'Radiology and imaging', place: 'imaging', floor: 'Ground floor', phone: '0141 496 0270' },
]

export const bookable = departments.filter((d) => d.place === 'outpatient' || d.name === 'Cardiology' || d.name === 'Neurology')

export const days = [
  { id: 'mon', label: 'Mon', date: '7 Dec' },
  { id: 'tue', label: 'Tue', date: '8 Dec' },
  { id: 'wed', label: 'Wed', date: '9 Dec' },
  { id: 'thu', label: 'Thu', date: '10 Dec' },
  { id: 'fri', label: 'Fri', date: '11 Dec' },
  { id: 'sat', label: 'Sat', date: '12 Dec' },
  { id: 'sun', label: 'Sun', date: '13 Dec', closed: true },
]

const times = ['08:30', '09:10', '09:50', '10:30', '11:10', '13:30', '14:10', '14:50', '15:30', '16:10']

// Deterministic sample availability, so every visitor sees the same demo.
export function slotsFor(department: string, day: string) {
  const seed = [...(department + day)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 9973, 7)
  return times.map((time, i) => ({ time, free: ((seed >> (i % 12)) + i * 3) % 4 !== 0 }))
}

export const visiting = [
  { ward: 'General wards', hours: '11:00–20:00', note: 'Two visitors per bed' },
  { ward: 'Maternity', hours: '14:00–20:00', note: 'Birth partners at any time' },
  { ward: 'Children’s ward', hours: '14:00–19:00', note: 'Parents and carers at any time' },
  { ward: 'Intensive care', hours: 'By arrangement', note: 'Call the ward first: 0141 496 0390' },
]
