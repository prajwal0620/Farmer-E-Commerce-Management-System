package com.farmersystem.backend.model;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "weather_logs")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class WeatherLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String locationName;
    private Double lat;
    private Double lon;

    private Double temperature;
    private Integer humidity;
    private Double windSpeed;
    private Double rainProbability;
    private Integer uvIndex;

    private LocalDateTime timestamp;
}