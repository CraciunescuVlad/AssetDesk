package com.assetdesk.users;

import com.assetdesk.common.ConflictException;
import com.assetdesk.common.NotFoundException;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.argThat;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class UserServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private DepartmentRepository departmentRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @InjectMocks
    private UserService userService;

    private Department department() {
        Department department = new Department();
        department.setName("Vânzări");
        return department;
    }

    private User existingUser() {
        User user = new User();
        user.setFullName("Maria Ionescu");
        user.setEmail("maria@assetdesk.ro");
        user.setPasswordHash("hash-vechi");
        user.setRole(Role.EMPLOYEE);
        user.setDepartment(department());
        return user;
    }

    @Test
    void createNormalizesEmailAndStoresHashedPassword() {
        CreateUserRequest request = new CreateUserRequest("  Maria Ionescu ", "  Maria@AssetDesk.ro ",
                "parola123", Role.EMPLOYEE, 1L);
        when(userRepository.existsByEmail("maria@assetdesk.ro")).thenReturn(false);
        when(departmentRepository.findById(1L)).thenReturn(Optional.of(department()));
        when(passwordEncoder.encode("parola123")).thenReturn("hash-nou");
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> invocation.getArgument(0));

        UserDto result = userService.create(request);

        assertThat(result.email()).isEqualTo("maria@assetdesk.ro");
        assertThat(result.fullName()).isEqualTo("Maria Ionescu");
        assertThat(result.departmentName()).isEqualTo("Vânzări");
        verify(userRepository).save(argThat(user ->
                user.getPasswordHash().equals("hash-nou")));
    }

    @Test
    void createWithExistingEmailThrowsConflictAndSavesNothing() {
        CreateUserRequest request = new CreateUserRequest("Maria Ionescu", "maria@assetdesk.ro",
                "parola123", Role.EMPLOYEE, 1L);
        when(userRepository.existsByEmail("maria@assetdesk.ro")).thenReturn(true);

        assertThatThrownBy(() -> userService.create(request))
                .isInstanceOf(ConflictException.class)
                .hasMessageContaining("maria@assetdesk.ro");

        verify(userRepository, never()).save(any());
    }

    @Test
    void createWithMissingDepartmentThrowsNotFound() {
        CreateUserRequest request = new CreateUserRequest("Maria Ionescu", "maria@assetdesk.ro",
                "parola123", Role.EMPLOYEE, 99L);
        when(userRepository.existsByEmail("maria@assetdesk.ro")).thenReturn(false);
        when(departmentRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> userService.create(request))
                .isInstanceOf(NotFoundException.class);

        verify(userRepository, never()).save(any());
    }

    @Test
    void updateWithoutPasswordKeepsOldHash() {
        User user = existingUser();
        when(userRepository.findById(1L)).thenReturn(Optional.of(user));
        when(userRepository.existsByEmailAndIdNot("maria@assetdesk.ro", 1L)).thenReturn(false);
        when(departmentRepository.findById(1L)).thenReturn(Optional.of(department()));

        userService.update(1L, new UpdateUserRequest("Maria Ionescu", "maria@assetdesk.ro",
                null, Role.MANAGER, 1L));

        assertThat(user.getPasswordHash()).isEqualTo("hash-vechi");
        assertThat(user.getRole()).isEqualTo(Role.MANAGER);
        verify(passwordEncoder, never()).encode(anyString());
    }

    @Test
    void updateWithNewPasswordStoresNewHash() {
        User user = existingUser();
        when(userRepository.findById(1L)).thenReturn(Optional.of(user));
        when(userRepository.existsByEmailAndIdNot("maria@assetdesk.ro", 1L)).thenReturn(false);
        when(departmentRepository.findById(1L)).thenReturn(Optional.of(department()));
        when(passwordEncoder.encode("parolaNoua")).thenReturn("hash-nou");

        userService.update(1L, new UpdateUserRequest("Maria Ionescu", "maria@assetdesk.ro",
                "parolaNoua", Role.EMPLOYEE, 1L));

        assertThat(user.getPasswordHash()).isEqualTo("hash-nou");
    }

    @Test
    void updateWithEmailOfAnotherUserThrowsConflict() {
        User user = existingUser();
        when(userRepository.findById(1L)).thenReturn(Optional.of(user));
        when(userRepository.existsByEmailAndIdNot("ion@assetdesk.ro", 1L)).thenReturn(true);

        assertThatThrownBy(() -> userService.update(1L, new UpdateUserRequest("Maria Ionescu",
                "ion@assetdesk.ro", null, Role.EMPLOYEE, 1L)))
                .isInstanceOf(ConflictException.class);

        assertThat(user.getEmail()).isEqualTo("maria@assetdesk.ro");
    }

    @Test
    void getUserThatDoesNotExistThrowsNotFound() {
        when(userRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> userService.getUser(99L))
                .isInstanceOf(NotFoundException.class)
                .hasMessageContaining("99");
    }
}
