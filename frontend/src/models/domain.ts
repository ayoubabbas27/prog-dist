export type Role = 'admin' | 'user'
export type EventStatus = 'upcoming' | 'ongoing' | 'past' | 'cancelled'
export type RegistrationStatus = 'confirmed' | 'cancelled' | 'waitlisted'
export type TicketType = 'standard' | 'vip' | 'online'

export interface AuthUser {
  id: number
  email: string
  username: string
  role: Role
  name: string
  avatar: string
}

export interface EventRecord {
  id: number
  title: string
  description: string
  category: string
  location: string
  date: string
  time: string | null
  capacity: number
  price: number
  image: string
  status: EventStatus
  registeredCount: number
  isFull: boolean
  organizer: string
  createdAt: string
  updatedAt: string
}

export interface EventPayload {
  title: string
  description?: string
  category: string
  location?: string
  date: string
  time?: string | null
  capacity?: number
  price?: number
  image?: string
  status?: EventStatus
}

export interface ParticipantRecord {
  id: number
  firstName: string
  lastName: string
  fullName: string
  email: string
  phone: string
  organization: string
  createdAt: string
  updatedAt: string
}

export interface ParticipantPayload {
  firstName: string
  lastName: string
  email: string
  phone?: string
  organization?: string
}

export interface RegistrationRecord {
  id: number
  participant: ParticipantRecord | null
  participantId: number
  eventId: number
  eventTitle: string
  eventDate: string
  ticketType: TicketType
  status: RegistrationStatus
  notes: string
  registeredAt: string
  updatedAt: string
}

export interface RegistrationPayload {
  participantId?: number
  eventId: number
  ticketType: TicketType
  status: RegistrationStatus
  notes?: string
}

export interface DashboardStats {
  totalEvents: number
  upcomingEvents: number
  totalParticipants: number
  totalRegistrations: number
  recentEvents: EventRecord[]
}

export interface Speaker {
  id: number
  name: string
  role: string
  company: string
  image: string
}

export interface MarketingEvent {
  id: number
  title: string
  date: string
  day: string
  month: string
  time: string
  location: string
  category: string
  price: number
  image: string
  description: string
  seats: number
  organizer: string
}
