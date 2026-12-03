package com.assetdesk.assignments;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record ReturnAssignmentRequest(
        @NotNull(message = "Starea fizică la returnare este obligatorie.")
        ReturnCondition condition,

        @Size(max = 500, message = "Observațiile pot avea cel mult 500 de caractere.")
        String notes
) {
}
