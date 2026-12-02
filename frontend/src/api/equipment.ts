import axios from 'axios'
import type { AuditEntry, Equipment, EquipmentRequest } from '../types'
import client from './client'

export interface EquipmentFilters {
  status?: string
  type?: string
  search?: string
}

export async function getEquipment(filters: EquipmentFilters = {}): Promise<Equipment[]> {
  const params: EquipmentFilters = {}
  if (filters.status) params.status = filters.status
  if (filters.type) params.type = filters.type
  if (filters.search) params.search = filters.search
  const response = await client.get<Equipment[]>('/equipment', { params })
  return response.data
}

export async function getEquipmentById(id: number | string): Promise<Equipment> {
  const response = await client.get<Equipment>(`/equipment/${id}`)
  return response.data
}

export async function createEquipment(data: EquipmentRequest): Promise<Equipment> {
  const response = await client.post<Equipment>('/equipment', data)
  return response.data
}

export async function updateEquipment(id: number | string, data: EquipmentRequest): Promise<Equipment> {
  const response = await client.put<Equipment>(`/equipment/${id}`, data)
  return response.data
}

export async function getEquipmentHistory(id: number | string): Promise<AuditEntry[] | null> {
  try {
    const response = await client.get<AuditEntry[]>(`/equipment/${id}/history`)
    return response.data
  } catch (error) {
    if (
      axios.isAxiosError(error) &&
      error.response?.status === 404 &&
      error.response.data?.message === 'Adresa cerută nu există.'
    ) {
      return null
    }
    throw error
  }
}

export async function sendToService(id: number, details: string | null): Promise<Equipment> {
  const response = await client.post<Equipment>(`/equipment/${id}/send-to-service`, { details })
  return response.data
}

export async function markRepaired(id: number, details: string | null): Promise<Equipment> {
  const response = await client.post<Equipment>(`/equipment/${id}/repair`, { details })
  return response.data
}

export async function retireEquipment(id: number, reason: string | null): Promise<Equipment> {
  const response = await client.post<Equipment>(`/equipment/${id}/retire`, { reason })
  return response.data
}
