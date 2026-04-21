import type { UserRecord } from '@/types/dashboard'

const FIRST_NAMES = [
  'Liam',
  'Noah',
  'Emma',
  'Olivia',
  'Ava',
  'Sophia',
  'Mason',
  'Ethan',
  'Lucas',
  'Mia',
]

const LAST_NAMES = [
  'Johnson',
  'Williams',
  'Brown',
  'Garcia',
  'Miller',
  'Davis',
  'Lopez',
  'Clark',
  'Taylor',
  'Hall',
]

const COMPANIES = [
  'Northwind',
  'Globex',
  'Initech',
  'Wayne Labs',
  'Stark Systems',
  'Umbrella',
  'Hooli',
  'Aperture',
]

const ROLES = ['Admin', 'Manager', 'Analyst', 'Support', 'Engineer']

function seededRandom(seed: number): number {
  const x = Math.sin(seed) * 10000
  return x - Math.floor(x)
}

function toISODate(year: number, month: number, day: number): string {
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

function buildUserRecord(index: number): UserRecord {
  const first = FIRST_NAMES[Math.floor(seededRandom(index + 1) * FIRST_NAMES.length)]
  const last = LAST_NAMES[Math.floor(seededRandom(index + 2) * LAST_NAMES.length)]
  const company = COMPANIES[Math.floor(seededRandom(index + 3) * COMPANIES.length)]
  const role = ROLES[Math.floor(seededRandom(index + 4) * ROLES.length)]

  const year = 2022 + Math.floor(seededRandom(index + 5) * 4)
  const month = 1 + Math.floor(seededRandom(index + 6) * 12)
  const day = 1 + Math.floor(seededRandom(index + 7) * 28)

  const name = `${first} ${last}`
  const email = `${first.toLowerCase()}.${last.toLowerCase()}${index}@example.com`

  return {
    id: index,
    name,
    email,
    company,
    role,
    signupDate: toISODate(year, month, day),
  }
}

export const MOCK_USERS: UserRecord[] = Array.from({ length: 150 }, (_, idx) =>
  buildUserRecord(idx + 1),
)
