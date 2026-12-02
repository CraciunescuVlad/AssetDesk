package com.assetdesk.users;

import java.time.LocalDateTime;

public record UserDto(
        Long id,
        String fullName,
        String email,
        Role role,
        Long departmentId,
        String departmentName,
        LocalDateTime createdAt
) {

    public static UserDto from(User user) {
        return new UserDto(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getRole(),
                user.getDepartment().getId(),
                user.getDepartment().getName(),
                user.getCreatedAt()
        );
    }
}
