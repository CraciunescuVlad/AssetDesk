package com.assetdesk.equipment;

import com.assetdesk.assignments.Assignment;
import com.assetdesk.assignments.AssignmentRepository;
import com.assetdesk.assignments.AssignmentStatus;
import com.assetdesk.common.BadRequestException;
import com.assetdesk.common.ConflictException;
import com.assetdesk.common.NotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.assetdesk.audit.AuditAction;
import com.assetdesk.audit.AuditLogDto;
import com.assetdesk.audit.AuditService;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class EquipmentService {

    private static final List<AssignmentStatus> ACTIVE_STATUSES =
            List.of(AssignmentStatus.PENDING, AssignmentStatus.CONFIRMED);

    private final EquipmentRepository equipmentRepository;
        private final AssignmentRepository assignmentRepository;
        private final AuditService auditService;

        public EquipmentService(EquipmentRepository equipmentRepository, AssignmentRepository assignmentRepository,
                                AuditService auditService) {
            this.equipmentRepository = equipmentRepository;
            this.assignmentRepository = assignmentRepository;
            this.auditService = auditService;
        }

    @Transactional(readOnly = true)
    public List<EquipmentDto> findAll(EquipmentStatus status, EquipmentType type, String search) {
        if (search != null && search.isBlank()) {
            search = null;
        }
        if (search != null) {
            search = search.trim();
        }

        Map<Long, Assignment> activeByEquipment = new HashMap<>();
        for (Assignment assignment : assignmentRepository.findByStatusIn(ACTIVE_STATUSES)) {
            activeByEquipment.put(assignment.getEquipment().getId(), assignment);
        }

        return equipmentRepository.search(status, type, search).stream()
                .map(equipment -> EquipmentDto.from(equipment, activeByEquipment.get(equipment.getId())))
                .toList();
    }

    @Transactional(readOnly = true)
    public EquipmentDto findById(Long id) {
        Equipment equipment = getEquipment(id);
        return toDto(equipment);
    }

    @Transactional
    public EquipmentDto create(EquipmentRequest request) {
        String serialNumber = request.serialNumber().trim();
        if (equipmentRepository.existsBySerialNumber(serialNumber)) {
            throw new ConflictException("Există deja un echipament cu seria " + serialNumber + ".");
        }
        checkWarranty(request);

        Equipment equipment = new Equipment();
        copyFields(request, equipment);
        equipment.setStatus(EquipmentStatus.AVAILABLE);

        Equipment saved = equipmentRepository.save(equipment);
                auditService.record(saved, AuditAction.CREATED, null, saved.getStatus(), "Echipament adăugat în registru.");

                return toDto(saved);
    }

    @Transactional
    public EquipmentDto update(Long id, EquipmentRequest request) {
        Equipment equipment = getEquipment(id);
        if (equipment.getStatus() == EquipmentStatus.RETIRED) {
            throw new ConflictException("Echipamentul este casat și nu mai poate fi modificat.");
        }

        String serialNumber = request.serialNumber().trim();
        if (equipmentRepository.existsBySerialNumberAndIdNot(serialNumber, id)) {
            throw new ConflictException("Există deja un echipament cu seria " + serialNumber + ".");
        }
        checkWarranty(request);

        copyFields(request, equipment);
        equipmentRepository.flush();

auditService.record(equipment, AuditAction.UPDATED, equipment.getStatus(), equipment.getStatus(),
                "Datele echipamentului au fost modificate.");

        return toDto(equipment);
    }

    @Transactional(readOnly = true)
        public List<AuditLogDto> getHistory(Long id) {
            getEquipment(id);
            return auditService.findHistory(id);
        }

    public Equipment getEquipment(Long id) {
        return equipmentRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Echipamentul cu id-ul " + id + " nu există."));
    }

    private EquipmentDto toDto(Equipment equipment) {
        Assignment activeAssignment = assignmentRepository
                .findFirstByEquipmentIdAndStatusIn(equipment.getId(), ACTIVE_STATUSES)
                .orElse(null);
        return EquipmentDto.from(equipment, activeAssignment);
    }

    private void checkWarranty(EquipmentRequest request) {
        if (request.warrantyEndDate() != null && request.warrantyEndDate().isBefore(request.purchaseDate())) {
            throw new BadRequestException("Data de expirare a garanției nu poate fi înainte de data achiziției.");
        }
    }

    private void copyFields(EquipmentRequest request, Equipment equipment) {
        equipment.setType(request.type());
        equipment.setBrand(request.brand().trim());
        equipment.setModel(request.model().trim());
        equipment.setSerialNumber(request.serialNumber().trim());
        equipment.setPurchaseDate(request.purchaseDate());
        equipment.setWarrantyEndDate(request.warrantyEndDate());
        equipment.setNotes(request.notes());
    }
}
