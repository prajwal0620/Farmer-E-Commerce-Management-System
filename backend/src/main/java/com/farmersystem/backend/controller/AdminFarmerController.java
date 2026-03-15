package com.farmersystem.backend.controller;

import com.farmersystem.backend.model.Farmer;
import com.farmersystem.backend.repository.FarmerRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/farmers")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class AdminFarmerController {

    private final FarmerRepository farmerRepository;

    @GetMapping
    public ResponseEntity<List<Farmer>> list() {
        return ResponseEntity.ok(farmerRepository.findAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Farmer> get(@PathVariable Long id) {
        return ResponseEntity.ok(
                farmerRepository.findById(id)
                        .orElseThrow(() -> new RuntimeException("Farmer not found"))
        );
    }
}