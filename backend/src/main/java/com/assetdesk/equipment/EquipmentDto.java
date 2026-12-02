package com.assetdesk.equipment;

import com.assetdesk.assignments.Assignment;
import com.assetdesk.assignments.AssignmentStatus;

import java.time.LocalDate;
import java.time.LocalDateTime;

public record EquipmentDto(
        Long id,
        EquipmentType type,
        String brand,
        String model,
        String serialNumber,
        LocalDate purchaseDate,
        LocalDate warrantyEndDate,
        EquipmentStatus status,
        String notes,
        LocalDateTime createdAt,
        LocalDateTime updatedAt,
        Long activeAssignmentId,
        AssignmentStatus activeAssignmentStatus,
        Long assignedToId,
        String assignedToName
) {

    public static EquipmentDto from(Equipment equipment, Assignment activeAssignment) {
        Long assignmentId = null;
        AssignmentStatus assignmentStatus = null;
        Long employeeId = null;
        String employeeName = null;
        if (activeAssignment != null) {
            assignmentId = activeAssignment.getId();
            assignmentStatus = activeAssignment.getStatus();
            employeeId = activeAssignment.getEmployee().getId();
            employeeName = activeAssignment.getEmployee().getFullName();
        }

        return new EquipmentDto(
                equipment.getId(),
                equipment.getType(),
                equipment.getBrand(),
                equipment.getModel(),
                equipment.getSerialNumber(),
                equipment.getPurchaseDate(),
                equipment.getWarrantyEndDate(),
                equipment.getStatus(),
                equipment.getNotes(),
                equipment.getCreatedAt(),
                equipment.getUpdatedAt(),
                assignmentId,
                assignmentStatus,
                employeeId,
                employeeName
        );
    }
}
