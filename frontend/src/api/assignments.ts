import axios from 'axios'
import type { Assignment, ReturnCondition } from '../types'
import client from './client'

export async function getAssignments(status?: string): Promise<Assignment[]> {
  const params = status ? { status } : {}
  const response = await client.get<Assignment[]>('/assignments', { params })
  return response.data
}

export async function getAssignmentById(id: number): Promise<Assignment> {
  const response = await client.get<Assignment>(`/assignments/${id}`)
  return response.data
}

export async function getMyAssignments(userId: number): Promise<Assignment[]> {
  try {
    const response = await client.get<Assignment[]>('/me/assignments')
    return response.data
  } catch (error) {
    if (!axios.isAxiosError(error) || error.response?.status !== 404) {
      throw error
    }
    const all = await getAssignments()
    return all.filter((a) => a.employeeId === userId)
  }
}

export async function createAssignment(equipmentId: number, employeeId: number, notes: string | null): Promise<Assignment> {
  const response = await client.post<Assignment>('/assignments', { equipmentId, employeeId, notes })
  return response.data
}

export async function confirmAssignment(id: number): Promise<Assignment> {
  const response = await client.post<Assignment>(`/assignments/${id}/confirm`)
  return response.data
}

export async function refuseAssignment(id: number, reason: string): Promise<Assignment> {
  const response = await client.post<Assignment>(`/assignments/${id}/refuse`, { reason })
  return response.data
}

export async function cancelAssignment(id: number): Promise<Assignment> {
  const response = await client.post<Assignment>(`/assignments/${id}/cancel`)
  return response.data
}

export async function returnAssignment(id: number, condition: ReturnCondition, notes: string | null): Promise<Assignment> {
  const response = await client.post<Assignment>(`/assignments/${id}/return`, { condition, notes })
  return response.data
}
