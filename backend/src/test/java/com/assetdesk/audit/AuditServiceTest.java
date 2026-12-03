package com.assetdesk.audit;

import com.assetdesk.equipment.Equipment;
import com.assetdesk.equipment.EquipmentStatus;
import com.assetdesk.users.User;
import com.assetdesk.users.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AuditServiceTest {

    @Mock
    private AuditLogRepository auditLogRepository;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private AuditService auditService;

    private User user(String fullName) {
        User user = new User();
        user.setFullName(fullName);
        user.setEmail("it@assetdesk.ro");
        return user;
    }

    @Test
    void recordSavesEntryWithAllFields() {
        Equipment equipment = new Equipment();
        User itUser = user("Andrei Popescu");
        when(userRepository.findByEmail("it@assetdesk.ro")).thenReturn(Optional.of(itUser));

        auditService.record(equipment, AuditAction.RETIRED, EquipmentStatus.AVAILABLE,
                EquipmentStatus.RETIRED, "Echipament casat.");

        ArgumentCaptor<AuditLog> captor = ArgumentCaptor.forClass(AuditLog.class);
        verify(auditLogRepository).save(captor.capture());
        AuditLog saved = captor.getValue();
        assertThat(saved.getEquipment()).isSameAs(equipment);
        assertThat(saved.getUser()).isSameAs(itUser);
        assertThat(saved.getAction()).isEqualTo(AuditAction.RETIRED);
        assertThat(saved.getOldStatus()).isEqualTo(EquipmentStatus.AVAILABLE);
        assertThat(saved.getNewStatus()).isEqualTo(EquipmentStatus.RETIRED);
        assertThat(saved.getDetails()).isEqualTo("Echipament casat.");
    }

    @Test
    void recordWithoutUserThrowsAndSavesNothing() {
        when(userRepository.findByEmail("it@assetdesk.ro")).thenReturn(Optional.empty());

        assertThatThrownBy(() -> auditService.record(new Equipment(), AuditAction.CREATED,
                null, EquipmentStatus.AVAILABLE, "Echipament adăugat în registru."))
                .isInstanceOf(IllegalStateException.class);

        verify(auditLogRepository, never()).save(any());
    }

    @Test
    void findHistoryConvertsEntriesToDtosInSameOrder() {
        Equipment equipment = new Equipment();
        User itUser = user("Andrei Popescu");
        AuditLog newer = new AuditLog(equipment, itUser, AuditAction.UPDATED,
                EquipmentStatus.AVAILABLE, EquipmentStatus.AVAILABLE, "Datele echipamentului au fost modificate.");
        AuditLog older = new AuditLog(equipment, itUser, AuditAction.CREATED,
                null, EquipmentStatus.AVAILABLE, "Echipament adăugat în registru.");
        when(auditLogRepository.findByEquipmentIdOrderByCreatedAtDescIdDesc(5L)).thenReturn(List.of(newer, older));

        List<AuditLogDto> history = auditService.findHistory(5L);

        assertThat(history).hasSize(2);
        assertThat(history.get(0).action()).isEqualTo(AuditAction.UPDATED);
        assertThat(history.get(1).action()).isEqualTo(AuditAction.CREATED);
        assertThat(history.get(1).oldStatus()).isNull();
        assertThat(history.get(0).userName()).isEqualTo("Andrei Popescu");
    }
}
