package com.assetdesk.assignments;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record RefuseAssignmentRequest(
        @NotBlank(message = "Motivul refuzului este obligatoriu.")
        @Size(max = 500, message = "Motivul poate avea cel mult 500 de caractere.")
        String reason
) {
}
