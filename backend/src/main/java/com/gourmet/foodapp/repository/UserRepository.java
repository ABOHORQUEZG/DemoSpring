// backend/src/main/java/com/gourmet/foodapp/repository/UserRepository.java
package com.gourmet.foodapp.repository;

import com.gourmet.foodapp.entity.User;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserRepository extends JpaRepository<User, Long> {
  Optional<User> findByEmailIgnoreCase(String email);
  boolean existsByEmailIgnoreCase(String email);
}
