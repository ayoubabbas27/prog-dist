import { requestJson } from './api'
import type { RegistrationPayload, RegistrationRecord, RegistrationStatus, TicketType } from '../models/domain'

export type { RegistrationPayload, RegistrationRecord, RegistrationStatus, TicketType } from '../models/domain'

interface ApiRegistrationRecord {
  id: number
  participant: {
    id: number
    first_name: string
    last_name: string
    full_name: string
    email: string
    phone: string
    organization: string
    created_at: string
    updated_at: string
  } | null
  event: number
  event_title: string
  event_date: string
  ticket_type: TicketType
  status: RegistrationStatus
  notes: string
  registered_at: string
  updated_at: string
}

function normalizeParticipant(participant: ApiRegistrationRecord['participant']) {
  if (!participant) return null
  return {
    id: participant.id,
    firstName: participant.first_name,
    lastName: participant.last_name,
    fullName: participant.full_name,
    email: participant.email,
    phone: participant.phone,
    organization: participant.organization,
    createdAt: participant.created_at,
    updatedAt: participant.updated_at,
  }
}

export function normalizeRegistration(registration: ApiRegistrationRecord): RegistrationRecord {
  return {
    id: registration.id,
    participant: normalizeParticipant(registration.participant),
    participantId: registration.participant?.id ?? 0,
    eventId: registration.event,
    eventTitle: registration.event_title,
    eventDate: registration.event_date,
    ticketType: registration.ticket_type,
    status: registration.status,
    notes: registration.notes,
    registeredAt: registration.registered_at,
    updatedAt: registration.updated_at,
  }
}

export async function listRegistrations() {
  const payload = await requestJson<ApiRegistrationRecord[]>('/registrations/')
  return payload.map(normalizeRegistration)
}

export async function getRegistration(registrationId: number) {
  const payload = await requestJson<ApiRegistrationRecord>(`/registrations/${registrationId}/`)
  return normalizeRegistration(payload)
}

export async function createRegistration(payload: RegistrationPayload) {
  const body: Record<string, unknown> = {
    event: payload.eventId,
    ticket_type: payload.ticketType,
    status: payload.status,
    notes: payload.notes ?? '',
  }

  if (payload.participantId) {
    body.participant = payload.participantId
  }

  const registration = await requestJson<ApiRegistrationRecord>('/registrations/', {
    method: 'POST',
    body: JSON.stringify(body),
  })
  return normalizeRegistration(registration)
}

export async function createMyRegistration(eventId: number, ticketType: TicketType = 'standard', notes = '') {
  return createRegistration({
    eventId,
    ticketType,
    status: 'confirmed',
    notes,
  })
}

export async function updateRegistration(registrationId: number, payload: Partial<RegistrationPayload>) {
  const registration = await requestJson<ApiRegistrationRecord>(`/registrations/${registrationId}/`, {
    method: 'PATCH',
    body: JSON.stringify({
      ticket_type: payload.ticketType,
      status: payload.status,
      notes: payload.notes,
    }),
  })
  return normalizeRegistration(registration)
}

export async function deleteRegistration(registrationId: number) {
  await requestJson<void>(`/registrations/${registrationId}/`, {
    method: 'DELETE',
  })
}

export async function cancelRegistration(registrationId: number) {
  const registration = await requestJson<ApiRegistrationRecord>(`/registrations/${registrationId}/cancel/`, {
    method: 'POST',
  })
  return normalizeRegistration(registration)
}
