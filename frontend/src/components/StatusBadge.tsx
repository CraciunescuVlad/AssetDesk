import type { AssignmentStatus, EquipmentStatus } from '../types'
import { ASSIGNMENT_STATUS, EQUIPMENT_STATUS } from '../utils/labels'

export function StatusBadge({ status }: { status: EquipmentStatus }) {
  return <span className={`badge badge-${status.toLowerCase()}`}>{EQUIPMENT_STATUS[status]}</span>
}

export function AssignmentBadge({ status }: { status: AssignmentStatus }) {
  return <span className={`badge badge-a-${status.toLowerCase()}`}>{ASSIGNMENT_STATUS[status]}</span>
}
