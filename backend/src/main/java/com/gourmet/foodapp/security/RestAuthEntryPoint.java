package com.gourmet.foodapp.security;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.gourmet.foodapp.exception.ApiError;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.time.Instant;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.web.AuthenticationEntryPoint;
import org.springframework.stereotype.Component;

@Component
public class RestAuthEntryPoint implements AuthenticationEntryPoint {

  private final ObjectMapper mapper;

  public RestAuthEntryPoint(ObjectMapper mapper) {
    this.mapper = mapper;
  }

  @Override
  public void commence(HttpServletRequest request, HttpServletResponse response, AuthenticationException authException)
      throws IOException {

    ApiError body = new ApiError(
        Instant.now(),
        HttpStatus.UNAUTHORIZED.value(),
        HttpStatus.UNAUTHORIZED.getReasonPhrase(),
        "No autenticado.",
        request.getRequestURI(),
        "UNAUTHENTICATED",
        Map.of()
    );

    response.setStatus(HttpStatus.UNAUTHORIZED.value());
    response.setContentType("application/json");
    mapper.writeValue(response.getOutputStream(), body);
  }
}
