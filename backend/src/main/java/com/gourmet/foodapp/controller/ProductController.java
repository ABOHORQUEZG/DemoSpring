package com.gourmet.foodapp.controller;

import com.gourmet.foodapp.dto.ProductDtos;
import com.gourmet.foodapp.entity.ProductCategory;
import com.gourmet.foodapp.exception.ApiException;
import com.gourmet.foodapp.service.ProductService;
import java.util.Arrays;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/products")
public class ProductController {

  private final ProductService service;

  public ProductController(ProductService service) {
    this.service = service;
  }

  @GetMapping
  public ProductDtos.PagedResponse<ProductDtos.ProductResponse> list(
      @RequestParam(required = false) String q,
      @RequestParam(required = false) String category,
      @RequestParam(defaultValue = "0") int page,
      @RequestParam(defaultValue = "40") int size
  ) {
    ProductCategory cat = parseCategory(category);
    return service.search(q, cat, page, size);
  }

  @GetMapping("/{id}")
  public ProductDtos.ProductResponse get(@PathVariable Long id) {
    return service.getById(id);
  }

  @GetMapping("/categories")
  public List<String> categories() {
    return Arrays.stream(ProductCategory.values()).map(Enum::name).toList();
  }

  private ProductCategory parseCategory(String category) {
    if (category == null || category.isBlank()) return null;
    try {
      return ProductCategory.valueOf(category.trim().toUpperCase());
    } catch (IllegalArgumentException e) {
      throw new ApiException(HttpStatus.BAD_REQUEST, "INVALID_CATEGORY", "Categoría inválida.");
    }
  }
}
