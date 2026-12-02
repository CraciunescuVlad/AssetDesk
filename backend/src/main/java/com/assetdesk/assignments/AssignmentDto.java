package com.assetdesk.assignments;

import java.time.LocalDateTime;

public record AssignmentDto(
        Long id,
        Long equipmentId,
        String equipmentName,
        String serialNumber,
        Long employeeId,
        String employeeName,
        Long assignedById,
        String assignedByName,
        AssignmentStatus status,
        LocalDateTime assignedAt,
        LocalDateTime confirmedAt,
        LocalDateTime returnedAt,
        ReturnCondition returnCondition,
        String refusalReason,
        String notes
) {

    public static AssignmentDto from(Assignment assignment) {
        return new AssignmentDto(
                assignment.getId(),
                assignment.getEquipment().getId(),
                assignment.getEquipment().getBrand() + " " + assignment.getEquipment().getModel(),
                assignment.getEquipment().getSerialNumber(),
                assignment.getEmployee().getId(),
                assignment.getEmployee().getFullName(),
                assignment.getAssignedBy().getId(),
                assignment.getAssignedBy().getFullName(),
                assignment.getStatus(),
                assignment.getAssignedAt(),
                assignment.getConfirmedAt(),
                assignment.getReturnedAt(),
                assignment.getReturnCondition(),
                assignment.getRefusalReason(),
                assignment.getNotes()
        );
    }
}
