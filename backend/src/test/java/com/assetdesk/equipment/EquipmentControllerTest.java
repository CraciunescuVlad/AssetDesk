package com.assetdesk.equipment;

import com.assetdesk.audit.AuditAction;
import com.assetdesk.audit.AuditLogDto;
import com.assetdesk.auth.SecurityConfig;
import com.assetdesk.common.ConflictException;
import com.assetdesk.common.NotFoundException;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.time.LocalDateTime;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(EquipmentController.class)
@Import(SecurityConfig.class)
class EquipmentControllerTest {

    private static final String VALID_BODY = """
            {"type":"LAPTOP","brand":"Dell","model":"Latitude 5440","serialNumber":"SN-001",
             "purchaseDate":"2026-01-10","warrantyEndDate":"2028-01-10"}
            """;

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private EquipmentService equipmentService;

    @Test
    void createWithMissingFieldsReturns400WithFieldErrors() throws Exception {
        mockMvc.perform(post("/api/equipment")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"type\":\"LAPTOP\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.fieldErrors.serialNumber").value("Seria este obligatorie."))
                .andExpect(jsonPath("$.fieldErrors.brand").exists());

        verify(equipmentService, never()).create(any());
    }

    @Test
    void createWithDuplicateSerialReturns409() throws Exception {
        when(equipmentService.create(any()))
                .thenThrow(new ConflictException("Există deja un echipament cu seria SN-001."));

        mockMvc.perform(post("/api/equipment")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(VALID_BODY))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.status").value(409))
                .andExpect(jsonPath("$.message").value("Există deja un echipament cu seria SN-001."));
    }

    @Test
    void historyReturnsAuditEntries() throws Exception {
        AuditLogDto entry = new AuditLogDto(1L, AuditAction.CREATED, null, EquipmentStatus.AVAILABLE,
                "Echipament adăugat în registru.", 1L, "Andrei Popescu", LocalDateTime.of(2026, 12, 2, 10, 0));
        when(equipmentService.getHistory(5L)).thenReturn(List.of(entry));

        mockMvc.perform(get("/api/equipment/5/history"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].action").value("CREATED"))
                .andExpect(jsonPath("$[0].newStatus").value("AVAILABLE"))
                .andExpect(jsonPath("$[0].userName").value("Andrei Popescu"));
    }

    @Test
    void historyOfMissingEquipmentReturns404() throws Exception {
        when(equipmentService.getHistory(99L))
                .thenThrow(new NotFoundException("Echipamentul cu id-ul 99 nu există."));

        mockMvc.perform(get("/api/equipment/99/history"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Echipamentul cu id-ul 99 nu există."));
    }

    @Test
    void invalidIdReturns400() throws Exception {
        mockMvc.perform(get("/api/equipment/abc"))
                .andExpect(status().isBadRequest());
    }
}
