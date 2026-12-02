package com.assetdesk.alerts;

import com.assetdesk.equipment.Equipment;
import com.assetdesk.equipment.EquipmentStatus;
import com.assetdesk.equipment.EquipmentType;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;

public record WarrantyAlertDto(
        Long equipmentId,
        EquipmentType type,
        String brand,
        String model,
        String serialNumber,
        EquipmentStatus status,
        LocalDate warrantyEndDate,
        long daysLeft
) {

    public static WarrantyAlertDto from(Equipment equipment, LocalDate today) {
        return new WarrantyAlertDto(
                equipment.getId(),
                equipment.getType(),
                equipment.getBrand(),
                equipment.getModel(),
                equipment.getSerialNumber(),
                equipment.getStatus(),
                equipment.getWarrantyEndDate(),
                ChronoUnit.DAYS.between(today, equipment.getWarrantyEndDate())
        );
    }
}
