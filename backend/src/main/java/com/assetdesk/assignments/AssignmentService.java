package com.assetdesk.assignments;

import com.assetdesk.common.NotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AssignmentService {

    private final AssignmentRepository assignmentRepository;

    public AssignmentService(AssignmentRepository assignmentRepository) {
        this.assignmentRepository = assignmentRepository;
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
        Assignment assignment = assignmentRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Atribuirea cu id-ul " + id + " nu există."));
        return AssignmentDto.from(assignment);
    }
}
