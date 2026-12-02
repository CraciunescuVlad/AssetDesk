import type { Department, Role, User, UserRequest } from '../types'
import client from './client'

export async function getUsers(role?: Role): Promise<User[]> {
  const params = role ? { role } : {}
  const response = await client.get<User[]>('/users', { params })
  return response.data
}

export async function createUser(data: UserRequest): Promise<User> {
  const response = await client.post<User>('/users', data)
  return response.data
}

export async function updateUser(id: number, data: UserRequest): Promise<User> {
  const response = await client.put<User>(`/users/${id}`, data)
  return response.data
}

export async function getDepartments(): Promise<Department[]> {
  const response = await client.get<Department[]>('/departments')
  return response.data
}
