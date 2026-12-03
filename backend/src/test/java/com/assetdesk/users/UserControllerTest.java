package com.assetdesk.users;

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
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(UserController.class)
@Import(SecurityConfig.class)
class UserControllerTest {

    private static final String VALID_BODY = """
            {"fullName":"Maria Ionescu","email":"maria@assetdesk.ro","password":"parola123",
             "role":"EMPLOYEE","departmentId":1}
            """;

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private UserService userService;

    private UserDto maria() {
        return new UserDto(1L, "Maria Ionescu", "maria@assetdesk.ro", Role.EMPLOYEE,
                1L, "Vânzări", LocalDateTime.of(2026, 12, 1, 9, 0));
    }

    @Test
    void createReturns201WithoutPassword() throws Exception {
        when(userService.create(any())).thenReturn(maria());

        mockMvc.perform(post("/api/users")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(VALID_BODY))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.email").value("maria@assetdesk.ro"))
                .andExpect(jsonPath("$.departmentName").value("Vânzări"))
                .andExpect(jsonPath("$.password").doesNotExist())
                .andExpect(jsonPath("$.passwordHash").doesNotExist());
    }

    @Test
    void createWithInvalidDataReturns400WithFieldErrors() throws Exception {
        mockMvc.perform(post("/api/users")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"fullName":"","email":"nu-e-email","password":"123","role":"EMPLOYEE"}
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.fullName").value("Numele este obligatoriu."))
                .andExpect(jsonPath("$.fieldErrors.email").value("Email-ul nu are un format valid."))
                .andExpect(jsonPath("$.fieldErrors.password").exists())
                .andExpect(jsonPath("$.fieldErrors.departmentId").value("Departamentul este obligatoriu."));

        verify(userService, never()).create(any());
    }

    @Test
    void createWithUnknownRoleReturns400() throws Exception {
        mockMvc.perform(post("/api/users")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(VALID_BODY.replace("EMPLOYEE", "ADMIN")))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Cererea nu are un format valid. Verifică datele trimise."));
    }

    @Test
    void createWithDuplicateEmailReturns409() throws Exception {
        when(userService.create(any()))
                .thenThrow(new ConflictException("Există deja un cont cu email-ul maria@assetdesk.ro."));

        mockMvc.perform(post("/api/users")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(VALID_BODY))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").value("Există deja un cont cu email-ul maria@assetdesk.ro."));
    }

    @Test
    void updateMissingUserReturns404() throws Exception {
        when(userService.update(any(), any()))
                .thenThrow(new NotFoundException("Utilizatorul cu id-ul 99 nu există."));

        mockMvc.perform(put("/api/users/99")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(VALID_BODY))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404));
    }

    @Test
    void getAllFiltersByRole() throws Exception {
        when(userService.findAll(Role.EMPLOYEE)).thenReturn(List.of(maria()));

        mockMvc.perform(get("/api/users").param("role", "EMPLOYEE"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].fullName").value("Maria Ionescu"));
    }
}
