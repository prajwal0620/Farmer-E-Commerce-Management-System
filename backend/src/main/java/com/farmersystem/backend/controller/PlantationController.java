package com.farmersystem.backend.controller;

import com.farmersystem.backend.model.*;
import com.farmersystem.backend.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/farmers/{farmerId}/plantation")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class PlantationController {

    private final FarmerRepository farmerRepository;
    private final PlantationRecordRepository plantationRecordRepository;

    @PostMapping
    public ResponseEntity<PlantationRecord> add(
            @PathVariable Long farmerId,
            @RequestBody PlantationRecord record
    ) {
        Farmer farmer = farmerRepository.findById(farmerId)
                .orElseThrow(() -> new RuntimeException("Farmer not found"));
        record.setId(null);
        record.setFarmer(farmer);
        return ResponseEntity.ok(plantationRecordRepository.save(record));
    }

    @GetMapping
    public ResponseEntity<List<PlantationRecord>> list(@PathVariable Long farmerId) {
        Farmer farmer = farmerRepository.findById(farmerId)
                .orElseThrow(() -> new RuntimeException("Farmer not found"));
        return ResponseEntity.ok(
                plantationRecordRepository.findByFarmerOrderByPlantingDateDesc(farmer));
    }
}