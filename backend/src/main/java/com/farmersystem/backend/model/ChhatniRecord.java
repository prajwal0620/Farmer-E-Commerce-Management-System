package com.farmersystem.backend.model;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;

@Entity
@Table(name = "chhatni_records")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ChhatniRecord {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "farmer_id")
    private Farmer farmer;

    @Column(nullable = false)
    private String type;  // HARD / PICK

    @Column(nullable = false)
    private LocalDate date;

    @Column(nullable = false)
    private String blockName;

    private String notes;
}