package com.farmersystem.backend.controller;

import com.farmersystem.backend.model.MarketRate;
import com.farmersystem.backend.service.MarketRateService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/admin/market")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class AdminMarketController {

    private final MarketRateService marketRateService;

    @PostMapping
    public ResponseEntity<MarketRate> save(@RequestBody MarketRate rate) {
        return ResponseEntity.ok(marketRateService.save(rate));
    }

    @GetMapping
    public ResponseEntity<List<MarketRate>> getAll() {
        return ResponseEntity.ok(marketRateService.findAll());
    }

    @GetMapping("/date")
    public ResponseEntity<List<MarketRate>> getByDate(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date
    ) {
        return ResponseEntity.ok(marketRateService.findByDate(date));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        marketRateService.delete(id);
        return ResponseEntity.noContent().build();
    }
}