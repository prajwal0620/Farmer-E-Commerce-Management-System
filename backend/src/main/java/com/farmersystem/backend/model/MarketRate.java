package com.farmersystem.backend.model;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;

@Entity
@Table(name = "market_rates")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MarketRate {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String mandi;

    @Column(nullable = false)
    private Integer pricePerKg;

    @Column(nullable = false)
    private String type;        // Export/Local/Loose/Dura

    @Column(nullable = false)
    private LocalDate date;
}