// backend/src/main/java/com/gourmet/foodapp/entity/User.java
package com.gourmet.foodapp.entity;

import java.time.Instant;
import java.util.HashSet;
import java.util.Set;

import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.Table;

@Entity
@Table(name = "users")
public class User {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @Column(nullable = false, unique = true, length = 190)
  private String email;

  @Column(nullable = false)
  private String passwordHash;

  @Column(nullable = false, length = 120)
  private String fullName;

  @ElementCollection(fetch = FetchType.EAGER)
  @CollectionTable(name = "user_roles", joinColumns = @JoinColumn(name = "user_id"))
  @Enumerated(EnumType.STRING)
  @Column(name = "role", nullable = false)
  private Set<Role> roles = new HashSet<>();

  @Column(nullable = false)
  private Instant createdAt = Instant.now();

  @Column(nullable = false, columnDefinition = "boolean default false")
  private boolean mustChangePassword = false;

  private Instant tempPasswordExpiresAt;

  protected User() {}

  public User(String email, String passwordHash, String fullName, Set<Role> roles) {
    this.email = email;
    this.passwordHash = passwordHash;
    this.fullName = fullName;
    this.roles = roles;
    this.createdAt = Instant.now();
    this.mustChangePassword = false;
    this.tempPasswordExpiresAt = null;
  }

  public Long getId() { return id; }
  public String getEmail() { return email; }
  public void setEmail(String email) { this.email = email; }

  public String getPasswordHash() { return passwordHash; }
  public void setPasswordHash(String passwordHash) { this.passwordHash = passwordHash; }

  public String getFullName() { return fullName; }
  public void setFullName(String fullName) { this.fullName = fullName; }

  public Set<Role> getRoles() { return roles; }
  public void setRoles(Set<Role> roles) { this.roles = roles; }

  public Instant getCreatedAt() { return createdAt; }
  public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }

  public boolean isMustChangePassword() { return mustChangePassword; }
  public void setMustChangePassword(boolean mustChangePassword) { this.mustChangePassword = mustChangePassword; }

  public Instant getTempPasswordExpiresAt() { return tempPasswordExpiresAt; }
  public void setTempPasswordExpiresAt(Instant tempPasswordExpiresAt) { this.tempPasswordExpiresAt = tempPasswordExpiresAt; }
}
