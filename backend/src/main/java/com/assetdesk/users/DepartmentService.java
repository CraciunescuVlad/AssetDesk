package com.assetdesk.users;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class DepartmentService {

    private final DepartmentRepository departmentRepository;

    public DepartmentService(DepartmentRepository departmentRepository) {
        this.departmentRepository = departmentRepository;
    }

    public List<DepartmentDto> findAll() {
        return departmentRepository.findAllByOrderByNameAsc().stream()
                .map(DepartmentDto::from)
                .toList();
    }
}
