package com.farmersystem.backend.service;

import com.farmersystem.backend.model.MarketRate;

import java.time.LocalDate;
import java.util.List;

public interface MarketRateService {
    MarketRate save(MarketRate rate);
    List<MarketRate> findAll();
    List<MarketRate> findByDate(LocalDate date);
    void delete(Long id);
}