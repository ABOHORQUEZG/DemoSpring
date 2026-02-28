package com.gourmet.foodapp.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

  private final JwtService jwtService;
  private final CustomUserDetailsService userDetailsService;

  public JwtAuthenticationFilter(JwtService jwtService, CustomUserDetailsService userDetailsService) {
    this.jwtService = jwtService;
    this.userDetailsService = userDetailsService;
  }

  @Override
  protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
      throws ServletException, IOException {

    String authHeader = request.getHeader("Authorization");
    if (authHeader == null || !authHeader.startsWith("Bearer ")) {
      filterChain.doFilter(request, response);
      return;
    }

    String token = authHeader.substring(7);
    if (!jwtService.isTokenValid(token)) {
      filterChain.doFilter(request, response);
      return;
    }

    String email = jwtService.extractSubject(token);
    if (email != null && SecurityContextHolder.getContext().getAuthentication() == null) {
      UserDetails userDetails = userDetailsService.loadUserByUsername(email);
      UsernamePasswordAuthenticationToken auth = new UsernamePasswordAuthenticationToken(
          userDetails, null, userDetails.getAuthorities());
      auth.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
      SecurityContextHolder.getContext().setAuthentication(auth);

      if (userDetails instanceof UserPrincipal principal && principal.isMustChangePassword() && !allowedWhileMustChange(request)) {
        writeMustChangePassword(response, request.getRequestURI());
        return;
      }
    }

    filterChain.doFilter(request, response);
  }

  private boolean allowedWhileMustChange(HttpServletRequest request) {
    if ("OPTIONS".equalsIgnoreCase(request.getMethod())) return true;

    String path = request.getRequestURI();
    if (path == null) return false;

    if (path.startsWith("/api/products")) return true;
    if (path.equals("/api/auth/change-password")) return true;
    if (path.equals("/api/auth/login")) return true;
    if (path.equals("/api/auth/register")) return true;
    if (path.equals("/api/auth/forgot-password")) return true;

    return false;
  }

  private void writeMustChangePassword(HttpServletResponse response, String path) throws IOException {
    response.setStatus(HttpServletResponse.SC_FORBIDDEN);
    response.setContentType("application/json");
    response.setCharacterEncoding(StandardCharsets.UTF_8.name());

    String body = "{"
        + "\"timestamp\":\"" + Instant.now() + "\","
        + "\"status\":403,"
        + "\"error\":\"Forbidden\","
        + "\"message\":\"Debes cambiar tu contraseña para continuar.\","
        + "\"path\":\"" + (path == null ? "" : path) + "\","
        + "\"code\":\"MUST_CHANGE_PASSWORD\","
        + "\"fieldErrors\":{}"
        + "}";

    response.getWriter().write(body);
  }
}
