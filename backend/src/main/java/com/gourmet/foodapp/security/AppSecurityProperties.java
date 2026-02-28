package com.gourmet.foodapp.security;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "app.security")
public class AppSecurityProperties {

  private final Jwt jwt = new Jwt();
  private final PasswordReset passwordReset = new PasswordReset();

  public Jwt getJwt() { return jwt; }
  public PasswordReset getPasswordReset() { return passwordReset; }

  public static class Jwt {
    private String secret;
    private long expirationMinutes = 120;

    public String getSecret() { return secret; }
    public void setSecret(String secret) { this.secret = secret; }

    public long getExpirationMinutes() { return expirationMinutes; }
    public void setExpirationMinutes(long expirationMinutes) { this.expirationMinutes = expirationMinutes; }
  }

  public static class PasswordReset {
    private long tokenTtlMinutes = 30;
    private boolean returnTokenInResponse = false;

    public long getTokenTtlMinutes() { return tokenTtlMinutes; }
    public void setTokenTtlMinutes(long tokenTtlMinutes) { this.tokenTtlMinutes = tokenTtlMinutes; }

    public boolean isReturnTokenInResponse() { return returnTokenInResponse; }
    public void setReturnTokenInResponse(boolean returnTokenInResponse) { this.returnTokenInResponse = returnTokenInResponse; }
  }
}
