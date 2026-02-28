package com.gourmet.foodapp.service;

import java.util.ArrayList;
import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import com.gourmet.foodapp.dto.ProductDtos;
import com.gourmet.foodapp.entity.Product;
import com.gourmet.foodapp.entity.ProductCategory;
import com.gourmet.foodapp.exception.ApiException;
import com.gourmet.foodapp.repository.ProductRepository;

import jakarta.persistence.criteria.Predicate;

@Service
public class ProductService {

  private final ProductRepository products;

  public ProductService(ProductRepository products) {
    this.products = products;
  }

  public ProductDtos.PagedResponse<ProductDtos.ProductResponse> search(String q, ProductCategory category, int page, int size) {
    int safePage = Math.max(page, 0);
    int safeSize = Math.min(Math.max(size, 1), 100);

    String safeQ = (q == null || q.isBlank()) ? null : q.trim().toLowerCase();

    Specification<Product> spec = (root, query, cb) -> {
      List<Predicate> predicates = new ArrayList<>();

      if (category != null) {
        predicates.add(cb.equal(root.get("category"), category));
      }

      if (safeQ != null) {
        String like = "%" + safeQ + "%";
        predicates.add(cb.or(
            cb.like(cb.lower(root.get("name")), like),
            cb.like(cb.lower(root.get("description")), like)
        ));
      }

      return predicates.isEmpty() ? cb.conjunction() : cb.and(predicates.toArray(new Predicate[0]));
    };

    Page<Product> p = products.findAll(
        spec,
        PageRequest.of(safePage, safeSize, Sort.by(Sort.Direction.ASC, "name"))
    );

    List<ProductDtos.ProductResponse> content = p.getContent().stream().map(this::toResponse).toList();
    return new ProductDtos.PagedResponse<>(
        content,
        p.getNumber(),
        p.getSize(),
        p.getTotalElements(),
        p.getTotalPages()
    );
  }

  public ProductDtos.ProductResponse getById(Long id) {
    Product p = products.findById(id)
        .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Producto no encontrado."));
    return toResponse(p);
  }

  private ProductDtos.ProductResponse toResponse(Product p) {
    return new ProductDtos.ProductResponse(
        p.getId(),
        p.getName(),
        p.getDescription(),
        p.getPrice(),
        p.getCategory().name(),
        p.getImageUrl(),
        p.isAvailable()
    );
  }
}