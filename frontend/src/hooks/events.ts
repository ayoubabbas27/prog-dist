import { requestJson } from './api'
import type { EventPayload, EventRecord, EventStatus } from '../models/domain'

export type { EventPayload, EventRecord, EventStatus } from '../models/domain'

interface ApiEventRecord {
  id: number
  title: string
  description: string
  category: string
  location: string
  date: string
  time: string | null
  capacity: number
  price: string | number
  image: string
  status: EventStatus
  registered_count: number
  is_full: boolean
  organizer: string
  created_at: string
  updated_at: string
}

interface ApiEventDetailRecord extends ApiEventRecord {
  created_by?: {
    id: number
    email: string
    username: string
    role: 'admin' | 'user'
    first_name: string
    last_name: string
  }
}

export function normalizeEvent(event: ApiEventRecord): EventRecord {
  return {
    id: event.id,
    title: event.title,
    description: event.description,
    category: event.category,
    location: event.location,
    date: event.date,
    time: event.time,
    capacity: event.capacity,
    price: Number(event.price),
    image: event.image,
    status: event.status,
    registeredCount: event.registered_count,
    isFull: event.is_full,
    organizer: event.organizer,
    createdAt: event.created_at,
    updatedAt: event.updated_at,
  }
}

export async function listPublicEvents() {
  const payload = await requestJson<ApiEventRecord[]>('/public/events/')
  return payload.map(normalizeEvent)
}

export async function getPublicEvent(eventId: number) {
  const payload = await requestJson<ApiEventDetailRecord>(`/public/events/${eventId}/`)
  return normalizeEvent(payload)
}

export async function listEvents() {
  const payload = await requestJson<ApiEventRecord[]>('/events/')
  return payload.map(normalizeEvent)
}

export async function getEvent(eventId: number) {
  const payload = await requestJson<ApiEventDetailRecord>(`/events/${eventId}/`)
  return normalizeEvent(payload)
}

export async function createEvent(payload: EventPayload) {
  const event = await requestJson<ApiEventDetailRecord>('/events/', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
  return normalizeEvent(event)
}

export async function updateEvent(eventId: number, payload: Partial<EventPayload>) {
  const event = await requestJson<ApiEventDetailRecord>(`/events/${eventId}/`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  })
  return normalizeEvent(event)
}

export async function deleteEvent(eventId: number) {
  await requestJson<void>(`/events/${eventId}/`, {
    method: 'DELETE',
  })
}

export async function listEventRegistrations(eventId: number) {
  return requestJson<unknown[]>(`/events/${eventId}/registrations/`)
}
