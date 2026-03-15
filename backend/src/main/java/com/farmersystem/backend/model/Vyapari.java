package com.farmersystem.backend.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "vyapari")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Vyapari {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false, length = 15)
    private String phone;

    @Column(nullable = false)
    private String location;

    @Column(nullable = false)
    private String packingType;   // Export/Local/Loose/Dura

    private Integer lastRate;
}