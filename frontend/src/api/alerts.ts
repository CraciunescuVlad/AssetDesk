import type { WarrantyAlert } from '../types'
import client from './client'

export async function getWarrantyAlerts(): Promise<WarrantyAlert[]> {
  const response = await client.get<WarrantyAlert[]>('/alerts/warranty')
  return response.data
}
