package com.gourmet.foodapp.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "app.mail")
public class AppMailProperties {
  private boolean enabled = true;
  private String from;

  public boolean isEnabled() { return enabled; }
  public void setEnabled(boolean enabled) { this.enabled = enabled; }

  public String getFrom() { return from; }
  public void setFrom(String from) { this.from = from; }
}