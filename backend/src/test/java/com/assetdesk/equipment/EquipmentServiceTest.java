package com.assetdesk.equipment;

import com.assetdesk.assignments.AssignmentRepository;
import com.assetdesk.audit.AuditAction;
import com.assetdesk.audit.AuditService;
import com.assetdesk.common.BadRequestException;
import com.assetdesk.common.ConflictException;
import com.assetdesk.common.NotFoundException;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.ArgumentMatchers.isNull;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class EquipmentServiceTest {

    @Mock
    private EquipmentRepository equipmentRepository;

    @Mock
    private AssignmentRepository assignmentRepository;

    @Mock
    private AuditService auditService;

    @InjectMocks
    private EquipmentService equipmentService;

    private EquipmentRequest request(String serialNumber, LocalDate warrantyEndDate) {
        return new EquipmentRequest(EquipmentType.LAPTOP, "Dell", "Latitude 5440", serialNumber,
                LocalDate.of(2026, 1, 10), warrantyEndDate, null);
    }

    private Equipment existingEquipment(EquipmentStatus status) {
        Equipment equipment = new Equipment();
        equipment.setType(EquipmentType.LAPTOP);
        equipment.setBrand("Dell");
        equipment.setModel("Latitude 5440");
        equipment.setSerialNumber("SN-001");
        equipment.setPurchaseDate(LocalDate.of(2026, 1, 10));
        equipment.setStatus(status);
        return equipment;
    }

    @Test
    void createSetsStatusAvailableAndWritesAudit() {
        when(equipmentRepository.existsBySerialNumber("SN-001")).thenReturn(false);
        when(equipmentRepository.save(any(Equipment.class))).thenAnswer(invocation -> invocation.getArgument(0));

        EquipmentDto result = equipmentService.create(request("  SN-001  ", LocalDate.of(2028, 1, 10)));

        assertThat(result.status()).isEqualTo(EquipmentStatus.AVAILABLE);
        assertThat(result.serialNumber()).isEqualTo("SN-001");
        verify(auditService).record(any(Equipment.class), eq(AuditAction.CREATED),
                isNull(), eq(EquipmentStatus.AVAILABLE), anyString());
    }

    @Test
    void createWithDuplicateSerialThrowsConflictAndSavesNothing() {
        when(equipmentRepository.existsBySerialNumber("SN-001")).thenReturn(true);

        assertThatThrownBy(() -> equipmentService.create(request("SN-001", null)))
                .isInstanceOf(ConflictException.class)
                .hasMessageContaining("SN-001");

        verify(equipmentRepository, never()).save(any());
        verify(auditService, never()).record(any(), any(), any(), any(), any());
    }

    @Test
    void createWithWarrantyBeforePurchaseThrowsBadRequest() {
        when(equipmentRepository.existsBySerialNumber("SN-001")).thenReturn(false);

        assertThatThrownBy(() -> equipmentService.create(request("SN-001", LocalDate.of(2025, 1, 1))))
                .isInstanceOf(BadRequestException.class);

        verify(equipmentRepository, never()).save(any());
    }

    @Test
    void updateWritesAuditWithUnchangedStatus() {
        Equipment equipment = existingEquipment(EquipmentStatus.IN_USE);
        when(equipmentRepository.findById(1L)).thenReturn(Optional.of(equipment));
        when(equipmentRepository.existsBySerialNumberAndIdNot("SN-001", 1L)).thenReturn(false);

        equipmentService.update(1L, request("SN-001", null));

        verify(auditService).record(eq(equipment), eq(AuditAction.UPDATED),
                eq(EquipmentStatus.IN_USE), eq(EquipmentStatus.IN_USE), anyString());
    }

    @Test
    void updateWithSerialOfAnotherEquipmentThrowsConflict() {
        when(equipmentRepository.findById(1L)).thenReturn(Optional.of(existingEquipment(EquipmentStatus.AVAILABLE)));
        when(equipmentRepository.existsBySerialNumberAndIdNot("SN-002", 1L)).thenReturn(true);

        assertThatThrownBy(() -> equipmentService.update(1L, request("SN-002", null)))
                .isInstanceOf(ConflictException.class);

        verify(auditService, never()).record(any(), any(), any(), any(), any());
    }

    @Test
    void updateRetiredEquipmentThrowsConflict() {
        when(equipmentRepository.findById(1L)).thenReturn(Optional.of(existingEquipment(EquipmentStatus.RETIRED)));

        assertThatThrownBy(() -> equipmentService.update(1L, request("SN-001", null)))
                .isInstanceOf(ConflictException.class)
                .hasMessageContaining("casat");

        verify(auditService, never()).record(any(), any(), any(), any(), any());
    }

    @Test
    void historyOfMissingEquipmentThrowsNotFound() {
        when(equipmentRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> equipmentService.getHistory(99L))
                .isInstanceOf(NotFoundException.class);

        verify(auditService, never()).findHistory(anyLong());
    }
}
