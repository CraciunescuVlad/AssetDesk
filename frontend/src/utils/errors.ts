import axios from 'axios'
import type { ApiError } from '../types'

export function getErrorMessage(error: unknown): string {
  if (!axios.isAxiosError<ApiError>(error)) {
    return error instanceof Error ? error.message : 'A apărut o eroare neașteptată. Încearcă din nou.'
  }
  if (!error.response) {
    return 'Serverul nu răspunde. Verifică dacă backend-ul este pornit și încearcă din nou.'
  }
  const message = error.response.data?.message
  if (message === 'Adresa cerută nu există.') {
    return 'Această operațiune nu este încă disponibilă pe server.'
  }
  return message || 'A apărut o eroare neașteptată. Încearcă din nou.'
}

export function getErrorStatus(error: unknown): number | undefined {
  return axios.isAxiosError(error) ? error.response?.status : undefined
}

export function getFieldErrors(error: unknown): Record<string, string> {
  if (!axios.isAxiosError<ApiError>(error)) return {}
  return error.response?.data?.fieldErrors || {}
}
