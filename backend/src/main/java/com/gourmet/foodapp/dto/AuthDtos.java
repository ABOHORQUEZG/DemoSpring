package com.gourmet.foodapp.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.util.Set;

public final class AuthDtos {
  private AuthDtos() {}

  public record RegisterRequest(
      @NotBlank @Email @Size(max = 190) String email,
      @NotBlank @Size(min = 8, max = 72) String password,
      @NotBlank @Size(max = 120) String fullName
  ) {}

  public record LoginRequest(
      @NotBlank @Email @Size(max = 190) String email,
      @NotBlank @Size(min = 8, max = 72) String password
  ) {}

  public record ForgotPasswordRequest(
      @NotBlank @Email @Size(max = 190) String email
  ) {}

  public record ChangePasswordRequest(
      @NotBlank @Size(min = 8, max = 72) String newPassword
  ) {}

  public record UserResponse(
      Long id,
      String email,
      String fullName,
      Set<String> roles,
      boolean mustChangePassword
  ) {}

  public record AuthResponse(
      String token,
      UserResponse user
  ) {}

  public record MessageResponse(
      String message
  ) {}
}
