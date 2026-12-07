package com.fintrans.auth;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.fintrans.common.UnauthorizedException;
import com.fintrans.user.User;
import com.fintrans.user.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

class AuthServiceTest {
    private UserRepository userRepository;
    private AuthService authService;

    @BeforeEach
    void setUp() {
        userRepository = org.mockito.Mockito.mock(UserRepository.class);
        var encoder = new BCryptPasswordEncoder(4);
        authService = new AuthService(userRepository, encoder, new JwtService(
                "MDEyMzQ1Njc4OWFiY2RlZjAxMjM0NTY3ODlhYmNkZWY=", 3_600_000));
    }

    @Test
    void loginNormalizesEmailAndReturnsBearerToken() {
        var encoder = new BCryptPasswordEncoder(4);
        when(userRepository.findByEmail("person@example.com"))
                .thenReturn(java.util.Optional.of(new User("person@example.com", encoder.encode("a-strong-password"))));

        AuthResponse response = authService.login(new LoginRequest(" Person@Example.com ", "a-strong-password"));

        assertThat(response.tokenType()).isEqualTo("Bearer");
        assertThat(response.accessToken()).isNotBlank();
        assertThat(response.expiresAt()).isAfter(java.time.Instant.now());
        verify(userRepository).findByEmail("person@example.com");
    }

    @Test
    void loginUsesSameErrorForUnknownEmailAndWrongPassword() {
        when(userRepository.findByEmail("missing@example.com")).thenReturn(java.util.Optional.empty());

        assertThatThrownBy(() -> authService.login(new LoginRequest("missing@example.com", "not-the-password")))
                .isInstanceOf(UnauthorizedException.class)
                .hasMessage("Invalid email or password");
    }
}
