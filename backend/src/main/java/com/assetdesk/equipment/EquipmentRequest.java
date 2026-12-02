package com.assetdesk.equipment;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record EquipmentRequest(
        @NotNull(message = "Tipul este obligatoriu.")
        EquipmentType type,

        @NotBlank(message = "Marca este obligatorie.")
        @Size(max = 50, message = "Marca poate avea cel mult 50 de caractere.")
        String brand,

        @NotBlank(message = "Modelul este obligatoriu.")
        @Size(max = 100, message = "Modelul poate avea cel mult 100 de caractere.")
        String model,

        @NotBlank(message = "Seria este obligatorie.")
        @Size(max = 100, message = "Seria poate avea cel mult 100 de caractere.")
        String serialNumber,

        @NotNull(message = "Data achiziției este obligatorie.")
        @PastOrPresent(message = "Data achiziției nu poate fi în viitor.")
        LocalDate purchaseDate,

        LocalDate warrantyEndDate,

        @Size(max = 500, message = "Observațiile pot avea cel mult 500 de caractere.")
        String notes
) {
}
