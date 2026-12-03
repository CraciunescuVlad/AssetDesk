package com.assetdesk.alerts;

import com.assetdesk.equipment.Equipment;
import com.assetdesk.equipment.EquipmentRepository;
import com.assetdesk.equipment.EquipmentStatus;
import com.assetdesk.equipment.EquipmentType;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AlertServiceTest {

    @Mock
    private EquipmentRepository equipmentRepository;

    @InjectMocks
    private AlertService alertService;

    private Equipment equipmentWithWarranty(LocalDate warrantyEndDate) {
        Equipment equipment = new Equipment();
        equipment.setType(EquipmentType.LAPTOP);
        equipment.setBrand("Dell");
        equipment.setModel("Latitude 5440");
        equipment.setSerialNumber("SN-001");
        equipment.setStatus(EquipmentStatus.IN_USE);
        equipment.setWarrantyEndDate(warrantyEndDate);
        return equipment;
    }

    @Test
    void searchesNext30DaysAndExcludesRetiredEquipment() {
        LocalDate today = LocalDate.now();
        when(equipmentRepository.findByWarrantyEndDateBetweenAndStatusNotOrderByWarrantyEndDateAsc(
                any(), any(), any())).thenReturn(List.of());

        alertService.findExpiringWarranties();

        verify(equipmentRepository).findByWarrantyEndDateBetweenAndStatusNotOrderByWarrantyEndDateAsc(
                eq(today), eq(today.plusDays(30)), eq(EquipmentStatus.RETIRED));
    }

    @Test
    void calculatesDaysLeftForEachEquipment() {
        LocalDate today = LocalDate.now();
        when(equipmentRepository.findByWarrantyEndDateBetweenAndStatusNotOrderByWarrantyEndDateAsc(
                any(), any(), any())).thenReturn(List.of(
                equipmentWithWarranty(today),
                equipmentWithWarranty(today.plusDays(12))));

        List<WarrantyAlertDto> alerts = alertService.findExpiringWarranties();

        assertThat(alerts).hasSize(2);
        assertThat(alerts.get(0).daysLeft()).isZero();
        assertThat(alerts.get(1).daysLeft()).isEqualTo(12);
        assertThat(alerts.get(1).serialNumber()).isEqualTo("SN-001");
    }

    @Test
    void returnsEmptyListWhenNoWarrantyExpires() {
        when(equipmentRepository.findByWarrantyEndDateBetweenAndStatusNotOrderByWarrantyEndDateAsc(
                any(), any(), any())).thenReturn(List.of());

        assertThat(alertService.findExpiringWarranties()).isEmpty();
    }
}
