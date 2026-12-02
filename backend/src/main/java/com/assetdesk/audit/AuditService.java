package com.assetdesk.audit;

import com.assetdesk.equipment.Equipment;
import com.assetdesk.equipment.EquipmentStatus;
import com.assetdesk.users.User;
import com.assetdesk.users.UserRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AuditService {

    private static final String TEMPORARY_USER_EMAIL = "it@assetdesk.ro";

    private final AuditLogRepository auditLogRepository;
    private final UserRepository userRepository;

    public AuditService(AuditLogRepository auditLogRepository, UserRepository userRepository) {
        this.auditLogRepository = auditLogRepository;
        this.userRepository = userRepository;
    }

    public void record(Equipment equipment, AuditAction action,
                       EquipmentStatus oldStatus, EquipmentStatus newStatus, String details) {
        AuditLog auditLog = new AuditLog(equipment, getCurrentUser(), action, oldStatus, newStatus, details);
        auditLogRepository.save(auditLog);
    }

    public List<AuditLogDto> findHistory(Long equipmentId) {
        return auditLogRepository.findByEquipmentIdOrderByCreatedAtDescIdDesc(equipmentId).stream()
                .map(AuditLogDto::from)
                .toList();
    }

    private User getCurrentUser() {
        return userRepository.findByEmail(TEMPORARY_USER_EMAIL)
                .orElseThrow(() -> new IllegalStateException("Utilizatorul " + TEMPORARY_USER_EMAIL + " nu există."));
    }
   }