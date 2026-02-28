package com.gourmet.foodapp.service;

import com.gourmet.foodapp.dto.AuthDtos;
import com.gourmet.foodapp.entity.Role;
import com.gourmet.foodapp.entity.User;
import com.gourmet.foodapp.exception.ApiException;
import com.gourmet.foodapp.repository.UserRepository;
import com.gourmet.foodapp.security.AppSecurityProperties;
import com.gourmet.foodapp.security.JwtService;
import java.security.SecureRandom;
import java.time.Instant;
import java.util.Set;
import java.util.stream.Collectors;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

  private final UserRepository users;
  private final PasswordEncoder encoder;
  private final AuthenticationManager authManager;
  private final JwtService jwtService;
  private final MailService mail;
  private final AppSecurityProperties securityProps;

  private final SecureRandom random = new SecureRandom();

  public AuthService(
      UserRepository users,
      PasswordEncoder encoder,
      AuthenticationManager authManager,
      JwtService jwtService,
      MailService mail,
      AppSecurityProperties securityProps
  ) {
    this.users = users;
    this.encoder = encoder;
    this.authManager = authManager;
    this.jwtService = jwtService;
    this.mail = mail;
    this.securityProps = securityProps;
  }

  @Transactional
  public AuthDtos.AuthResponse register(AuthDtos.RegisterRequest req) {
    String email = normalize(req.email());
    if (users.existsByEmailIgnoreCase(email)) {
      throw new ApiException(HttpStatus.CONFLICT, "EMAIL_TAKEN", "El correo ya está registrado.");
    }

    User user = new User(email, encoder.encode(req.password()), req.fullName().trim(), Set.of(Role.USER));
    user = users.save(user);

    String token = jwtService.generateToken(user);
    return new AuthDtos.AuthResponse(token, toUserResponse(user));
  }

  public AuthDtos.AuthResponse login(AuthDtos.LoginRequest req) {
    String email = normalize(req.email());
    authManager.authenticate(new UsernamePasswordAuthenticationToken(email, req.password()));
    User user = users.findByEmailIgnoreCase(email)
        .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "INVALID_CREDENTIALS", "Credenciales inválidas."));

    if (user.isMustChangePassword()) {
      Instant exp = user.getTempPasswordExpiresAt();
      if (exp != null && Instant.now().isAfter(exp)) {
        throw new ApiException(HttpStatus.UNAUTHORIZED, "TEMP_PASSWORD_EXPIRED", "La contraseña temporal expiró. Solicita una nueva.");
      }
    }

    String token = jwtService.generateToken(user);
    return new AuthDtos.AuthResponse(token, toUserResponse(user));
  }

  @Transactional
  public AuthDtos.MessageResponse forgotPassword(AuthDtos.ForgotPasswordRequest req) {
    String email = normalize(req.email());
    var opt = users.findByEmailIgnoreCase(email);

    String msg = "Si el correo existe, recibirás una contraseña temporal en breve.";
    if (opt.isEmpty()) {
      return new AuthDtos.MessageResponse(msg);
    }

    User user = opt.get();
    String tempPassword = generateTempPassword();
    Instant expiresAt = Instant.now().plusSeconds(securityProps.getPasswordReset().getTokenTtlMinutes() * 60);

    user.setPasswordHash(encoder.encode(tempPassword));
    user.setMustChangePassword(true);
    user.setTempPasswordExpiresAt(expiresAt);

    users.save(user);
    mail.sendTemporaryPassword(user.getEmail(), user.getFullName(), tempPassword, expiresAt);

    return new AuthDtos.MessageResponse(msg);
  }

  @Transactional
  public AuthDtos.MessageResponse changePassword(String email, AuthDtos.ChangePasswordRequest req) {
    if (email == null || email.isBlank()) {
      throw new ApiException(HttpStatus.UNAUTHORIZED, "UNAUTHORIZED", "No autenticado.");
    }

    User user = users.findByEmailIgnoreCase(email)
        .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "UNAUTHORIZED", "No autenticado."));

    if (!user.isMustChangePassword()) {
      throw new ApiException(HttpStatus.BAD_REQUEST, "PASSWORD_CHANGE_NOT_REQUIRED", "No hay un cambio de contraseña pendiente.");
    }

    Instant exp = user.getTempPasswordExpiresAt();
    if (exp != null && Instant.now().isAfter(exp)) {
      throw new ApiException(HttpStatus.BAD_REQUEST, "TEMP_PASSWORD_EXPIRED", "La contraseña temporal expiró. Solicita una nueva.");
    }

    user.setPasswordHash(encoder.encode(req.newPassword()));
    user.setMustChangePassword(false);
    user.setTempPasswordExpiresAt(null);

    users.save(user);

    return new AuthDtos.MessageResponse("Contraseña actualizada correctamente.");
  }

  private String normalize(String email) {
    return email == null ? "" : email.trim().toLowerCase();
  }

  public AuthDtos.UserResponse toUserResponse(User user) {
    return new AuthDtos.UserResponse(
        user.getId(),
        user.getEmail(),
        user.getFullName(),
        user.getRoles().stream().map(Enum::name).collect(Collectors.toUnmodifiableSet()),
        user.isMustChangePassword()
    );
  }

  private String generateTempPassword() {
    final String upper = "ABCDEFGHJKLMNPQRSTUVWXYZ";
    final String lower = "abcdefghjkmnpqrstuvwxyz";
    final String digits = "23456789";
    final String specials = "@#$%";
    final String all = upper + lower + digits + specials;

    int len = 12;
    char[] out = new char[len];
    out[0] = upper.charAt(random.nextInt(upper.length()));
    out[1] = lower.charAt(random.nextInt(lower.length()));
    out[2] = digits.charAt(random.nextInt(digits.length()));
    out[3] = specials.charAt(random.nextInt(specials.length()));

    for (int i = 4; i < len; i++) {
      out[i] = all.charAt(random.nextInt(all.length()));
    }

    for (int i = out.length - 1; i > 0; i--) {
      int j = random.nextInt(i + 1);
      char tmp = out[i];
      out[i] = out[j];
      out[j] = tmp;
    }

    return new String(out);
  }
}
