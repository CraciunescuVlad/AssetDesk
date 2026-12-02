import axios from 'axios'
import type { Role, User } from '../types'
import client from './client'

interface LoginResponse {
  token: string
  user?: User
  userId?: number
  id?: number
  fullName: string
  email?: string
  role: Role
}

export interface LoginResult {
  token: string
  user: User
}

export async function login(email: string, password: string): Promise<LoginResult> {
  try {
    const response = await client.post<LoginResponse>('/auth/login', { email, password })
    const data = response.data
    const user: User = data.user ?? {
      id: data.userId ?? data.id ?? 0,
      fullName: data.fullName,
      email: data.email ?? email,
      role: data.role,
    }
    return { token: data.token, user }
  } catch (error) {
    if (!axios.isAxiosError(error) || error.response?.status !== 404) {
      throw error
    }
    return demoLogin(email)
  }
}

async function demoLogin(email: string): Promise<LoginResult> {
  const response = await client.get<User[]>('/users')
  const user = response.data.find((u) => u.email === email.trim().toLowerCase())
  if (!user) {
    throw new Error('Email sau parolă greșită.')
  }
  return { token: 'demo', user }
}
