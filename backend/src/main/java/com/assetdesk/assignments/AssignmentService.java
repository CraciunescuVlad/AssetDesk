package com.assetdesk.assignments;

import com.assetdesk.audit.AuditAction;
import com.assetdesk.audit.AuditService;
import com.assetdesk.common.ConflictException;
import com.assetdesk.common.NotFoundException;
import com.assetdesk.equipment.Equipment;
import com.assetdesk.equipment.EquipmentRepository;
import com.assetdesk.equipment.EquipmentStatus;
import com.assetdesk.users.User;
import com.assetdesk.users.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class AssignmentService {

    private static final List<AssignmentStatus> ACTIVE_STATUSES =
            List.of(AssignmentStatus.PENDING, AssignmentStatus.CONFIRMED);

    private static final String TEMPORARY_IT_EMAIL = "it@assetdesk.ro";

    private final AssignmentRepository assignmentRepository;
    private final EquipmentRepository equipmentRepository;
    private final UserRepository userRepository;
    private final AuditService auditService;

    public AssignmentService(AssignmentRepository assignmentRepository, EquipmentRepository equipmentRepository,
                             UserRepository userRepository, AuditService auditService) {
        this.assignmentRepository = assignmentRepository;
        this.equipmentRepository = equipmentRepository;
        this.userRepository = userRepository;
        this.auditService = auditService;
    }

    @Transactional(readOnly = true)
    public List<AssignmentDto> findAll(AssignmentStatus status) {
        List<Assignment> assignments;
        if (status == null) {
            assignments = assignmentRepository.findAllByOrderByAssignedAtDesc();
        } else {
            assignments = assignmentRepository.findByStatusOrderByAssignedAtDesc(status);
        }
        return assignments.stream().map(AssignmentDto::from).toList();
    }

    @Transactional(readOnly = true)
    public AssignmentDto findById(Long id) {
        return AssignmentDto.from(getAssignment(id));
    }

    @Transactional
    public AssignmentDto create(CreateAssignmentRequest request) {
        Equipment equipment = equipmentRepository.findById(request.equipmentId())
                .orElseThrow(() -> new NotFoundException("Echipamentul cu id-ul " + request.equipmentId() + " nu există."));
        User employee = userRepository.findById(request.employeeId())
                .orElseThrow(() -> new NotFoundException("Angajatul cu id-ul " + request.employeeId() + " nu există."));

        if (equipment.getStatus() != EquipmentStatus.AVAILABLE) {
            throw new ConflictException("Echipamentul nu este disponibil, deci nu poate fi atribuit.");
        }
        if (assignmentRepository.existsByEquipmentIdAndStatusIn(equipment.getId(), ACTIVE_STATUSES)) {
            throw new ConflictException("Echipamentul are deja o atribuire în așteptare sau confirmată.");
        }

        Assignment assignment = new Assignment();
        assignment.setEquipment(equipment);
        assignment.setEmployee(employee);
        assignment.setAssignedBy(getTemporaryItUser());
        assignment.setStatus(AssignmentStatus.PENDING);
        assignment.setAssignedAt(LocalDateTime.now());
        assignment.setNotes(request.notes());
        Assignment saved = assignmentRepository.save(assignment);

        auditService.record(equipment, AuditAction.ASSIGNED, equipment.getStatus(), equipment.getStatus(),
                "Atribuit către " + employee.getFullName() + ", în așteptarea confirmării.");
        return AssignmentDto.from(saved);
    }

    @Transactional
    public AssignmentDto confirm(Long id) {
        Assignment assignment = getAssignment(id);
        checkStatus(assignment, AssignmentStatus.PENDING, "Doar o atribuire în așteptare poate fi confirmată.");

        assignment.setStatus(AssignmentStatus.CONFIRMED);
        assignment.setConfirmedAt(LocalDateTime.now());
        changeEquipmentStatus(assignment.getEquipment(), EquipmentStatus.IN_USE, AuditAction.CONFIRMED,
                "Primire confirmată de " + assignment.getEmployee().getFullName() + ".");
        return AssignmentDto.from(assignment);
    }

    @Transactional
    public AssignmentDto refuse(Long id, RefuseAssignmentRequest request) {
        Assignment assignment = getAssignment(id);
        checkStatus(assignment, AssignmentStatus.PENDING, "Doar o atribuire în așteptare poate fi refuzată.");

        assignment.setStatus(AssignmentStatus.REFUSED);
        assignment.setRefusalReason(request.reason().trim());
        Equipment equipment = assignment.getEquipment();
        auditService.record(equipment, AuditAction.REFUSED, equipment.getStatus(), equipment.getStatus(),
                "Refuzat de " + assignment.getEmployee().getFullName() + ". Motiv: " + request.reason().trim());
        return AssignmentDto.from(assignment);
    }

    @Transactional
    public AssignmentDto cancel(Long id) {
        Assignment assignment = getAssignment(id);
        checkStatus(assignment, AssignmentStatus.PENDING, "Doar o atribuire în așteptare poate fi anulată.");

        assignment.setStatus(AssignmentStatus.CANCELLED);
        Equipment equipment = assignment.getEquipment();
        auditService.record(equipment, AuditAction.CANCELLED, equipment.getStatus(), equipment.getStatus(),
                "Atribuirea către " + assignment.getEmployee().getFullName() + " a fost anulată.");
        return AssignmentDto.from(assignment);
    }

    @Transactional
    public AssignmentDto returnEquipment(Long id, ReturnAssignmentRequest request) {
        Assignment assignment = getAssignment(id);
        checkStatus(assignment, AssignmentStatus.CONFIRMED, "Doar un echipament aflat în uz poate fi returnat.");

        assignment.setStatus(AssignmentStatus.RETURNED);
        assignment.setReturnedAt(LocalDateTime.now());
        assignment.setReturnCondition(request.condition());

        EquipmentStatus newStatus = EquipmentStatus.AVAILABLE;
        if (request.condition() == ReturnCondition.DEFECTIVE) {
            newStatus = EquipmentStatus.IN_SERVICE;
        }

        String details = "Returnat de " + assignment.getEmployee().getFullName()
                + ". Stare fizică: " + conditionLabel(request.condition()) + ".";
        if (request.notes() != null && !request.notes().isBlank()) {
            details = details + " " + request.notes().trim();
        }
        changeEquipmentStatus(assignment.getEquipment(), newStatus, AuditAction.RETURNED, details);
        return AssignmentDto.from(assignment);
    }

    private void changeEquipmentStatus(Equipment equipment, EquipmentStatus newStatus,
                                       AuditAction action, String details) {
        EquipmentStatus oldStatus = equipment.getStatus();
        equipment.setStatus(newStatus);
        auditService.record(equipment, action, oldStatus, newStatus, details);
    }

    private void checkStatus(Assignment assignment, AssignmentStatus expected, String message) {
        if (assignment.getStatus() != expected) {
            throw new ConflictException(message);
        }
    }

    private Assignment getAssignment(Long id) {
        return assignmentRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Atribuirea cu id-ul " + id + " nu există."));
    }

    private User getTemporaryItUser() {
        return userRepository.findByEmail(TEMPORARY_IT_EMAIL)
                .orElseThrow(() -> new IllegalStateException("Utilizatorul " + TEMPORARY_IT_EMAIL + " nu există."));
    }

    private String conditionLabel(ReturnCondition condition) {
        if (condition == ReturnCondition.GOOD) {
            return "bună";
        }
        if (condition == ReturnCondition.WORN) {
            return "uzată";
        }
        return "defectă";
    }
}
