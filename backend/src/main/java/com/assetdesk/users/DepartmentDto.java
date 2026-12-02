package com.assetdesk.users;

public record DepartmentDto(Long id, String name) {

    public static DepartmentDto from(Department department) {
        return new DepartmentDto(department.getId(), department.getName());
    }
}
