package com.farmersystem.backend.repository;

import com.farmersystem.backend.model.WeatherLog;
import org.springframework.data.jpa.repository.JpaRepository;

public interface WeatherLogRepository extends JpaRepository<WeatherLog, Long> { }
