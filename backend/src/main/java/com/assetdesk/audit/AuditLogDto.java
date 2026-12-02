package com.assetdesk.audit;

import com.assetdesk.equipment.EquipmentStatus;

import java.time.LocalDateTime;

public record AuditLogDto(
        Long id,
        AuditAction action,
        EquipmentStatus oldStatus,
        EquipmentStatus newStatus,
        String details,
        Long userId,
        String userName,
        LocalDateTime createdAt
) {

    public static AuditLogDto from(AuditLog auditLog) {
        return new AuditLogDto(
                auditLog.getId(),
                auditLog.getAction(),
                auditLog.getOldStatus(),
                auditLog.getNewStatus(),
                auditLog.getDetails(),
                auditLog.getUser().getId(),
                auditLog.getUser().getFullName(),
                auditLog.getCreatedAt()
        );
    }
}