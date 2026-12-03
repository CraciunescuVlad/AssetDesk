package com.assetdesk.assignments;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/assignments")
public class AssignmentController {

    private final AssignmentService assignmentService;

    public AssignmentController(AssignmentService assignmentService) {
        this.assignmentService = assignmentService;
    }

    @GetMapping
    public List<AssignmentDto> getAll(@RequestParam(required = false) AssignmentStatus status) {
        return assignmentService.findAll(status);
    }

    @GetMapping("/{id}")
    public AssignmentDto getById(@PathVariable Long id) {
        return assignmentService.findById(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public AssignmentDto create(@Valid @RequestBody CreateAssignmentRequest request) {
        return assignmentService.create(request);
    }

    @PostMapping("/{id}/confirm")
    public AssignmentDto confirm(@PathVariable Long id) {
        return assignmentService.confirm(id);
    }

    @PostMapping("/{id}/refuse")
    public AssignmentDto refuse(@PathVariable Long id, @Valid @RequestBody RefuseAssignmentRequest request) {
        return assignmentService.refuse(id, request);
    }

    @PostMapping("/{id}/cancel")
    public AssignmentDto cancel(@PathVariable Long id) {
        return assignmentService.cancel(id);
    }

    @PostMapping("/{id}/return")
    public AssignmentDto returnEquipment(@PathVariable Long id, @Valid @RequestBody ReturnAssignmentRequest request) {
        return assignmentService.returnEquipment(id, request);
    }
}
