package com.assetdesk.assignments;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface AssignmentRepository extends JpaRepository<Assignment, Long> {

    List<Assignment> findAllByOrderByAssignedAtDesc();

    List<Assignment> findByStatusOrderByAssignedAtDesc(AssignmentStatus status);

    List<Assignment> findByStatusIn(List<AssignmentStatus> statuses);

    Optional<Assignment> findFirstByEquipmentIdAndStatusIn(Long equipmentId, List<AssignmentStatus> statuses);

    boolean existsByEquipmentIdAndStatusIn(Long equipmentId, List<AssignmentStatus> statuses);

    List<Assignment> findByEmployeeIdOrderByAssignedAtDesc(Long employeeId);
}
