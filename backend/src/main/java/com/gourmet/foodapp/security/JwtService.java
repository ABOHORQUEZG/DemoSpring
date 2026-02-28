package com.gourmet.foodapp.security;

import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Base64;
import java.util.Date;
import java.util.Set;
import java.util.stream.Collectors;

import javax.crypto.SecretKey;

import org.springframework.stereotype.Service;

import com.gourmet.foodapp.entity.User;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;

@Service
public class JwtService {

  private final AppSecurityProperties props;
  private final SecretKey key;

  public JwtService(AppSecurityProperties props) {
    this.props = props;
    this.key = buildKey(props.getJwt().getSecret());
  }

  private SecretKey buildKey(String secret) {
    if (secret == null || secret.isBlank()) {
      // Dev fallback: genera una key HS256 válida
      return Jwts.SIG.HS256.key().build();
    }

    byte[] raw;
    try {
      raw = Base64.getDecoder().decode(secret);
    } catch (IllegalArgumentException e) {
      raw = secret.getBytes(StandardCharsets.UTF_8);
    }

    if (raw.length < 32) {
      throw new IllegalArgumentException("JWT secret debe tener al menos 32 bytes (256 bits) para HS256.");
    }

    return Keys.hmacShaKeyFor(raw);
  }

  public String generateToken(User user) {
    Instant now = Instant.now();
    Instant exp = now.plusSeconds(props.getJwt().getExpirationMinutes() * 60);

    Set<String> roles = user.getRoles().stream()
        .map(Enum::name)
        .collect(Collectors.toUnmodifiableSet());

    return Jwts.builder()
        .subject(user.getEmail())
        .issuedAt(Date.from(now))
        .expiration(Date.from(exp))
        .claim("uid", user.getId())
        .claim("name", user.getFullName())
        .claim("roles", roles)
        .signWith(key) // HS256
        .compact();
  }

  public String extractSubject(String token) {
    return parseClaims(token).getSubject();
  }

  public boolean isTokenValid(String token) {
    try {
      parseClaims(token);
      return true;
    } catch (Exception e) {
      return false;
    }
  }

  private Claims parseClaims(String token) {
    // JJWT 0.12.x
    return Jwts.parser()
        .verifyWith(key)
        .build()
        .parseSignedClaims(token)
        .getPayload();
  }
}