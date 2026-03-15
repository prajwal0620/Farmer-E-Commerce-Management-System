package com.farmersystem.backend.repository;

import com.farmersystem.backend.model.MarketRate;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MarketRateRepository extends JpaRepository<MarketRate, Long> {
    List<MarketRate> findByDate(java.time.LocalDate date);
}
