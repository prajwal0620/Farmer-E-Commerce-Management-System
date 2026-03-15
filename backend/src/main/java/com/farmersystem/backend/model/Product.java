package com.farmersystem.backend.model;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;

@Entity
@Table(name = "products")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Product {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "farmer_id")
    private Farmer farmer;

    private String imageUrl;
    private String grade;             // A, B, C
    private Integer quantityKg;
    private Integer expectedPricePerKg;

    @Column(nullable = false)
    private String status;            // PENDING, APPROVED, REJECTED

    @Column(nullable = false)
    private Instant createdAt;
}