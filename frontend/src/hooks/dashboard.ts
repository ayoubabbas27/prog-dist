import { requestJson } from './api'
import type { DashboardStats, EventRecord } from '../models/domain'

export type { DashboardStats } from '../models/domain'

interface ApiDashboardStats {
  total_events: number
  upcoming_events: number
  total_participants: number
  total_registrations: number
  recent_events: Array<{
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
    status: EventRecord['status']
    registered_count: number
    is_full: boolean
    organizer: string
    created_at: string
    updated_at: string
  }>
}

export async function getDashboardStats() {
  const payload = await requestJson<ApiDashboardStats>('/dashboard/')
  return {
    totalEvents: payload.total_events,
    upcomingEvents: payload.upcoming_events,
    totalParticipants: payload.total_participants,
    totalRegistrations: payload.total_registrations,
    recentEvents: payload.recent_events.map((event) => ({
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
    })),
  } as DashboardStats
}
