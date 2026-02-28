package com.gourmet.foodapp.dto;

import java.math.BigDecimal;
import java.util.List;

public final class ProductDtos {
  private ProductDtos() {}

  public record ProductResponse(
      Long id,
      String name,
      String description,
      BigDecimal price,
      String category,
      String imageUrl,
      boolean available
  ) {}

  public record PagedResponse<T>(
      List<T> content,
      int page,
      int size,
      long totalElements,
      int totalPages
  ) {}
}
