package com.farmersystem.backend.repository;

import com.farmersystem.backend.model.Farmer;
import com.farmersystem.backend.model.Product;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ProductRepository extends JpaRepository<Product, Long> {
    List<Product> findByFarmer(Farmer farmer);
    List<Product> findByStatus(String status);
}