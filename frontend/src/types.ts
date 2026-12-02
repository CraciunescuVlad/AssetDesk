export type Role = 'EMPLOYEE' | 'IT_STAFF' | 'MANAGER'
export type EquipmentStatus = 'AVAILABLE' | 'IN_USE' | 'IN_SERVICE' | 'RETIRED'
export type EquipmentType = 'LAPTOP' | 'DESKTOP' | 'MONITOR' | 'PHONE' | 'PRINTER' | 'OTHER'
export type AssignmentStatus = 'PENDING' | 'CONFIRMED' | 'REFUSED' | 'CANCELLED' | 'RETURNED'
export type ReturnCondition = 'GOOD' | 'WORN' | 'DEFECTIVE'
export type AuditAction =
  | 'CREATED'
  | 'UPDATED'
  | 'ASSIGNED'
  | 'CONFIRMED'
  | 'REFUSED'
  | 'CANCELLED'
  | 'RETURNED'
  | 'SENT_TO_SERVICE'
  | 'REPAIRED'
  | 'RETIRED'

export interface User {
  id: number
  fullName: string
  email: string
  role: Role
  departmentId?: number
  departmentName?: string
  createdAt?: string
}

export interface Department {
  id: number
  name: string
}

export interface Equipment {
  id: number
  type: EquipmentType
  brand: string
  model: string
  serialNumber: string
  purchaseDate: string
  warrantyEndDate: string | null
  status: EquipmentStatus
  notes: string | null
  createdAt: string
  updatedAt: string
  activeAssignmentId: number | null
  activeAssignmentStatus: AssignmentStatus | null
  assignedToId: number | null
  assignedToName: string | null
}

export interface EquipmentRequest {
  type: EquipmentType
  brand: string
  model: string
  serialNumber: string
  purchaseDate: string
  warrantyEndDate: string | null
  notes: string | null
}

export interface Assignment {
  id: number
  equipmentId: number
  equipmentName: string
  serialNumber: string
  employeeId: number
  employeeName: string
  assignedById: number
  assignedByName: string
  status: AssignmentStatus
  assignedAt: string
  confirmedAt: string | null
  returnedAt: string | null
  returnCondition: ReturnCondition | null
  refusalReason: string | null
  notes: string | null
}

export interface WarrantyAlert {
  equipmentId: number
  type: EquipmentType
  brand: string
  model: string
  serialNumber: string
  status: EquipmentStatus
  warrantyEndDate: string
  daysLeft: number
}

export interface AuditEntry {
  id: number
  action: AuditAction
  oldStatus: EquipmentStatus | null
  newStatus: EquipmentStatus | null
  details: string | null
  userName?: string
  createdAt: string
}

export interface UserRequest {
  fullName: string
  email: string
  password: string | null
  role: Role
  departmentId: number
}

export interface ApiError {
  status: number
  error: string
  message: string
  fieldErrors?: Record<string, string>
}
