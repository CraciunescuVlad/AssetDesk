package com.assetdesk.alerts;

import com.assetdesk.equipment.EquipmentRepository;
import com.assetdesk.equipment.EquipmentStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
public class AlertService {

    private static final int WARRANTY_ALERT_DAYS = 30;

    private final EquipmentRepository equipmentRepository;

    public AlertService(EquipmentRepository equipmentRepository) {
        this.equipmentRepository = equipmentRepository;
    }

    @Transactional(readOnly = true)
    public List<WarrantyAlertDto> findExpiringWarranties() {
        LocalDate today = LocalDate.now();
        LocalDate limit = today.plusDays(WARRANTY_ALERT_DAYS);
        return equipmentRepository
                .findByWarrantyEndDateBetweenAndStatusNotOrderByWarrantyEndDateAsc(today, limit, EquipmentStatus.RETIRED)
                .stream()
                .map(equipment -> WarrantyAlertDto.from(equipment, today))
                .toList();
    }
}
