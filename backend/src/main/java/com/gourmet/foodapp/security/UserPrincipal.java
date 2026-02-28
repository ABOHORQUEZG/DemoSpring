package com.gourmet.foodapp.security;

import com.gourmet.foodapp.entity.Role;
import com.gourmet.foodapp.entity.User;
import java.util.Collection;
import java.util.Set;
import java.util.stream.Collectors;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

public class UserPrincipal implements UserDetails {
  private final Long id;
  private final String email;
  private final String passwordHash;
  private final String fullName;
  private final Set<Role> roles;
  private final boolean mustChangePassword;

  public UserPrincipal(User user) {
    this.id = user.getId();
    this.email = user.getEmail();
    this.passwordHash = user.getPasswordHash();
    this.fullName = user.getFullName();
    this.roles = user.getRoles();
    this.mustChangePassword = user.isMustChangePassword();
  }

  public Long getId() { return id; }
  public String getFullName() { return fullName; }
  public boolean isMustChangePassword() { return mustChangePassword; }

  @Override
  public Collection<? extends GrantedAuthority> getAuthorities() {
    return roles.stream()
        .map(r -> new SimpleGrantedAuthority("ROLE_" + r.name()))
        .collect(Collectors.toUnmodifiableSet());
  }

  @Override public String getPassword() { return passwordHash; }
  @Override public String getUsername() { return email; }
  @Override public boolean isAccountNonExpired() { return true; }
  @Override public boolean isAccountNonLocked() { return true; }
  @Override public boolean isCredentialsNonExpired() { return true; }
  @Override public boolean isEnabled() { return true; }
}
