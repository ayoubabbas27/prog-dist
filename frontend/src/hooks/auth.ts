import { clearStoredAuth, requestJson, storeAuthTokens } from './api'
import type { AuthUser, Role } from '../models/domain'

export type { AuthUser } from '../models/domain'

export interface ApiUser {
  id: number
  email: string
  username: string
  role: Role
  first_name: string
  last_name: string
}

interface AuthResponse {
  user: ApiUser
  access: string
  refresh: string
}

function buildAvatar(name: string) {
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=7546ff&color=fff&bold=true`
}

export function toAuthUser(user: ApiUser): AuthUser {
  const name = `${user.first_name} ${user.last_name}`.trim() || user.username || user.email
  return {
    id: user.id,
    email: user.email,
    username: user.username,
    role: user.role,
    name,
    avatar: buildAvatar(name),
  }
}

export async function loginRequest(email: string, password: string) {
  const payload = await requestJson<AuthResponse>('/auth/login/', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  }, false)

  storeAuthTokens(payload.access, payload.refresh)
  return {
    user: toAuthUser(payload.user),
    accessToken: payload.access,
    refreshToken: payload.refresh,
  }
}

export async function registerRequest(data: {
  email: string
  username: string
  firstName: string
  lastName: string
  password: string
  passwordConfirm: string
  role?: 'admin' | 'user'
}) {
  const payload = await requestJson<AuthResponse>('/auth/register/', {
    method: 'POST',
    body: JSON.stringify({
      email: data.email,
      username: data.username,
      first_name: data.firstName,
      last_name: data.lastName,
      password: data.password,
      password_confirm: data.passwordConfirm,
      role: data.role ?? 'user',
    }),
  }, false)

  storeAuthTokens(payload.access, payload.refresh)
  return {
    user: toAuthUser(payload.user),
    accessToken: payload.access,
    refreshToken: payload.refresh,
  }
}

export async function meRequest() {
  const payload = await requestJson<ApiUser>('/auth/me/')
  return toAuthUser(payload)
}

export async function logoutRequest(refreshToken?: string) {
  if (refreshToken) {
    await requestJson<{ message: string }>('/auth/logout/', {
      method: 'POST',
      body: JSON.stringify({ refresh: refreshToken }),
    })
  }
  clearStoredAuth()
}
