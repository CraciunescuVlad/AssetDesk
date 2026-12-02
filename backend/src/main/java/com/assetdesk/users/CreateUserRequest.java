package com.assetdesk.users;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record CreateUserRequest(
        @NotBlank(message = "Numele este obligatoriu.")
        @Size(max = 100, message = "Numele poate avea cel mult 100 de caractere.")
        String fullName,

        @NotBlank(message = "Email-ul este obligatoriu.")
        @Email(message = "Email-ul nu are un format valid.")
        @Size(max = 150, message = "Email-ul poate avea cel mult 150 de caractere.")
        String email,

        @NotBlank(message = "Parola este obligatorie.")
        @Size(min = 6, max = 72, message = "Parola trebuie să aibă între 6 și 72 de caractere.")
        String password,

        @NotNull(message = "Rolul este obligatoriu.")
        Role role,

        @NotNull(message = "Departamentul este obligatoriu.")
        Long departmentId
) {
}
