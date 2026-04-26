import { requestJson } from './api'
import type { ParticipantPayload, ParticipantRecord } from '../models/domain'

export type { ParticipantPayload, ParticipantRecord } from '../models/domain'

interface ApiParticipantRecord {
  id: number
  first_name: string
  last_name: string
  full_name: string
  email: string
  phone: string
  organization: string
  created_at: string
  updated_at: string
}

export function normalizeParticipant(participant: ApiParticipantRecord): ParticipantRecord {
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

export async function listParticipants(search?: string) {
  const query = search ? `?search=${encodeURIComponent(search)}` : ''
  const payload = await requestJson<ApiParticipantRecord[]>(`/participants/${query}`)
  return payload.map(normalizeParticipant)
}

export async function getParticipant(participantId: number) {
  const payload = await requestJson<ApiParticipantRecord>(`/participants/${participantId}/`)
  return normalizeParticipant(payload)
}

export async function createParticipant(payload: ParticipantPayload) {
  const participant = await requestJson<ApiParticipantRecord>('/participants/', {
    method: 'POST',
    body: JSON.stringify({
      first_name: payload.firstName,
      last_name: payload.lastName,
      email: payload.email,
      phone: payload.phone ?? '',
      organization: payload.organization ?? '',
    }),
  })
  return normalizeParticipant(participant)
}

export async function updateParticipant(participantId: number, payload: Partial<ParticipantPayload>) {
  const participant = await requestJson<ApiParticipantRecord>(`/participants/${participantId}/`, {
    method: 'PATCH',
    body: JSON.stringify({
      first_name: payload.firstName,
      last_name: payload.lastName,
      email: payload.email,
      phone: payload.phone,
      organization: payload.organization,
    }),
  })
  return normalizeParticipant(participant)
}

export async function deleteParticipant(participantId: number) {
  await requestJson<void>(`/participants/${participantId}/`, {
    method: 'DELETE',
  })
}
