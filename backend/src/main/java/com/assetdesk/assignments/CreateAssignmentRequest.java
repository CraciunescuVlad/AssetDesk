package com.assetdesk.assignments;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record CreateAssignmentRequest(
        @NotNull(message = "Alege echipamentul.")
        Long equipmentId,

        @NotNull(message = "Alege angajatul.")
        Long employeeId,

        @Size(max = 500, message = "Observațiile pot avea cel mult 500 de caractere.")
        String notes
) {
}
