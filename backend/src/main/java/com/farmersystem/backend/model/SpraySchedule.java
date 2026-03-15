package com.farmersystem.backend.model;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;

@Entity
@Table(name = "spray_schedule")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SpraySchedule {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "farmer_id")
    private Farmer farmer;

    @Column(nullable = false)
    private LocalDate date;

    @Column(nullable = false)
    private String blockName;

    @Column(nullable = false)
    private String type;   // fungal/pesticide/growth

    @Column(nullable = false)
    private String product;

    @Column(nullable = false)
    private String dose;

    @Column(nullable = false)
    private Integer waterLitres;

    private String note;
}