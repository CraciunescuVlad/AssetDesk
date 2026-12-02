import type { AssignmentStatus, AuditAction, EquipmentStatus, EquipmentType, ReturnCondition, Role } from '../types'

export const EQUIPMENT_STATUS: Record<EquipmentStatus, string> = {
  AVAILABLE: 'Disponibil',
  IN_USE: 'În uz',
  IN_SERVICE: 'În service',
  RETIRED: 'Casat',
}

export const EQUIPMENT_TYPE: Record<EquipmentType, string> = {
  LAPTOP: 'Laptop',
  DESKTOP: 'Desktop',
  MONITOR: 'Monitor',
  PHONE: 'Telefon',
  PRINTER: 'Imprimantă',
  OTHER: 'Altele',
}

export const ASSIGNMENT_STATUS: Record<AssignmentStatus, string> = {
  PENDING: 'În așteptare',
  CONFIRMED: 'Confirmată',
  REFUSED: 'Refuzată',
  CANCELLED: 'Anulată',
  RETURNED: 'Returnată',
}

export const RETURN_CONDITION: Record<ReturnCondition, string> = {
  GOOD: 'Stare bună',
  WORN: 'Uzat',
  DEFECTIVE: 'Defect',
}

export const ROLE: Record<Role, string> = {
  EMPLOYEE: 'Angajat',
  IT_STAFF: 'Responsabil IT',
  MANAGER: 'Manager',
}

export const AUDIT_ACTION: Record<AuditAction, string> = {
  CREATED: 'Adăugat',
  UPDATED: 'Modificat',
  ASSIGNED: 'Atribuit',
  CONFIRMED: 'Confirmat',
  REFUSED: 'Refuzat',
  CANCELLED: 'Atribuire anulată',
  RETURNED: 'Returnat',
  SENT_TO_SERVICE: 'Trimis în service',
  REPAIRED: 'Reparat',
  RETIRED: 'Casat',
}
