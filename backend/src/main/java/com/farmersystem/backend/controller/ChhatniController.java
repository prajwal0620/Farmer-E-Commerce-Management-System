package com.farmersystem.backend.controller;

import com.farmersystem.backend.model.*;
import com.farmersystem.backend.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/farmers/{farmerId}/chhatni")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class ChhatniController {

    private final FarmerRepository farmerRepository;
    private final ChhatniRecordRepository chhatniRecordRepository;

    @PostMapping
    public ResponseEntity<ChhatniRecord> add(
            @PathVariable Long farmerId,
            @RequestBody ChhatniRecord record
    ) {
        Farmer farmer = farmerRepository.findById(farmerId)
                .orElseThrow(() -> new RuntimeException("Farmer not found"));
        record.setId(null);
        record.setFarmer(farmer);
        return ResponseEntity.ok(chhatniRecordRepository.save(record));
    }

    @GetMapping
    public ResponseEntity<List<ChhatniRecord>> list(@PathVariable Long farmerId) {
        Farmer farmer = farmerRepository.findById(farmerId)
                .orElseThrow(() -> new RuntimeException("Farmer not found"));
        return ResponseEntity.ok(
                chhatniRecordRepository.findByFarmerOrderByDateDesc(farmer));
    }
}