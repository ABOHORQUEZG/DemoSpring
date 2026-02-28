// backend/src/main/java/com/gourmet/foodapp/entity/Product.java
package com.gourmet.foodapp.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "products", indexes = {
  @Index(name = "idx_products_category", columnList = "category"),
  @Index(name = "idx_products_name", columnList = "name")
})
public class Product {

  @Id
  private Long id;

  @Column(nullable = false, length = 140)
  private String name;

  @Column(nullable = false, length = 1200)
  private String description;

  @Column(nullable = false, precision = 10, scale = 2)
  private BigDecimal price;

  @Enumerated(EnumType.STRING)
  @Column(nullable = false, length = 40)
  private ProductCategory category;

  @Column(nullable = false, length = 600)
  private String imageUrl;

  @Column(nullable = false)
  private boolean available = true;

  @Column(nullable = false)
  private Instant createdAt = Instant.now();

  protected Product() {}

  public Product(Long id, String name, String description, BigDecimal price, ProductCategory category, String imageUrl, boolean available) {
    this.id = id;
    this.name = name;
    this.description = description;
    this.price = price;
    this.category = category;
    this.imageUrl = imageUrl;
    this.available = available;
    this.createdAt = Instant.now();
  }

  public Long getId() { return id; }

  public String getName() { return name; }
  public void setName(String name) { this.name = name; }

  public String getDescription() { return description; }
  public void setDescription(String description) { this.description = description; }

  public BigDecimal getPrice() { return price; }
  public void setPrice(BigDecimal price) { this.price = price; }

  public ProductCategory getCategory() { return category; }
  public void setCategory(ProductCategory category) { this.category = category; }

  public String getImageUrl() { return imageUrl; }
  public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }

  public boolean isAvailable() { return available; }
  public void setAvailable(boolean available) { this.available = available; }

  public Instant getCreatedAt() { return createdAt; }
  public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
