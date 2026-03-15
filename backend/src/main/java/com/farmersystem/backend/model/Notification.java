package com.farmersystem.backend.model;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;
import java.util.List;

@Entity
@Table(name = "notifications")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Notification {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String title;

    @Column(nullable = false, length = 500)
    private String message;

    @ElementCollection
    @CollectionTable(name = "notification_channels", joinColumns = @JoinColumn(name = "notification_id"))
    @Column(name = "channel")
    private List<String> channels; // SMS/WhatsApp/Push/InApp

    @Column(nullable = false)
    private String targetType; // ALL_FARMERS / FARMER_PHONE / GRADE

    private String targetValue; // phone ya grade

    @Column(nullable = false)
    private String status;      // Queued/Sent/Failed

    @Column(nullable = false)
    private Instant createdAt;
}