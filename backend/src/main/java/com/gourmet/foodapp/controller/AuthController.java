package com.gourmet.foodapp.controller;

import com.gourmet.foodapp.dto.AuthDtos;
import com.gourmet.foodapp.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

  private final AuthService auth;

  public AuthController(AuthService auth) {
    this.auth = auth;
  }

  @PostMapping("/register")
  public ResponseEntity<AuthDtos.AuthResponse> register(@Valid @RequestBody AuthDtos.RegisterRequest req) {
    return ResponseEntity.ok(auth.register(req));
  }

  @PostMapping("/login")
  public ResponseEntity<AuthDtos.AuthResponse> login(@Valid @RequestBody AuthDtos.LoginRequest req) {
    return ResponseEntity.ok(auth.login(req));
  }

  @PostMapping("/forgot-password")
  public ResponseEntity<AuthDtos.MessageResponse> forgotPassword(@Valid @RequestBody AuthDtos.ForgotPasswordRequest req) {
    return ResponseEntity.ok(auth.forgotPassword(req));
  }

  @PostMapping("/change-password")
  public ResponseEntity<AuthDtos.MessageResponse> changePassword(
      Authentication authentication,
      @Valid @RequestBody AuthDtos.ChangePasswordRequest req
  ) {
    return ResponseEntity.ok(auth.changePassword(authentication.getName(), req));
  }
}
