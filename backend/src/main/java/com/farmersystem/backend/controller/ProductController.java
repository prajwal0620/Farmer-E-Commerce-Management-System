package com.farmersystem.backend.controller;

import com.farmersystem.backend.model.Farmer;
import com.farmersystem.backend.model.Product;
import com.farmersystem.backend.repository.FarmerRepository;
import com.farmersystem.backend.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.List;

@RestController
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class ProductController {

    private final ProductRepository productRepository;
    private final FarmerRepository farmerRepository;

    // Farmer: add product
    @PostMapping("/api/farmers/{farmerId}/products")
    public ResponseEntity<Product> addProduct(
            @PathVariable Long farmerId,
            @RequestBody Product product
    ) {
        Farmer farmer = farmerRepository.findById(farmerId)
                .orElseThrow(() -> new RuntimeException("Farmer not found"));

        product.setId(null);
        product.setFarmer(farmer);
        product.setStatus("PENDING");
        product.setCreatedAt(Instant.now());

        return ResponseEntity.ok(productRepository.save(product));
    }

    // Farmer: own products
    @GetMapping("/api/farmers/{farmerId}/products")
    public ResponseEntity<List<Product>> listForFarmer(@PathVariable Long farmerId) {
        Farmer farmer = farmerRepository.findById(farmerId)
                .orElseThrow(() -> new RuntimeException("Farmer not found"));
        return ResponseEntity.ok(productRepository.findByFarmer(farmer));
    }

    // Admin: pending products
    @GetMapping("/api/admin/products/pending")
    public ResponseEntity<List<Product>> pending() {
        return ResponseEntity.ok(productRepository.findByStatus("PENDING"));
    }

    @PostMapping("/api/admin/products/{id}/approve")
    public ResponseEntity<Product> approve(
            @PathVariable Long id,
            @RequestParam String status  // APPROVED or REJECTED
    ) {
        Product p = productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Product not found"));
        p.setStatus(status);
        return ResponseEntity.ok(productRepository.save(p));
    }
}