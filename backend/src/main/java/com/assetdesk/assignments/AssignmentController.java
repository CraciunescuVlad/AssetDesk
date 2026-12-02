package com.assetdesk.assignments;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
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
}
