package com.assetdesk.audit;

import org.springframework.data.repository.Repository;

import java.util.List;

public interface AuditLogRepository extends Repository<AuditLog, Long> {

    AuditLog save(AuditLog auditLog);

    List<AuditLog> findByEquipmentIdOrderByCreatedAtDescIdDesc(Long equipmentId);
}
