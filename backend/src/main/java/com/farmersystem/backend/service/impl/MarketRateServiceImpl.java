package com.farmersystem.backend.service.impl;

import com.farmersystem.backend.model.MarketRate;
import com.farmersystem.backend.repository.MarketRateRepository;
import com.farmersystem.backend.service.MarketRateService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class MarketRateServiceImpl implements MarketRateService {

    private final MarketRateRepository repo;

    @Override
    public MarketRate save(MarketRate rate) {
        if (rate.getDate() == null)
            rate.setDate(LocalDate.now());
        return repo.save(rate);
    }

    @Override
    public List<MarketRate> findAll() {
        return repo.findAll();
    }

    @Override
    public List<MarketRate> findByDate(LocalDate date) {
        return repo.findByDate(date);
    }

    @Override
    public void delete(Long id) {
        repo.deleteById(id);
    }
}