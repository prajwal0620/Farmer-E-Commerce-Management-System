package com.farmersystem.backend.controller;

import com.farmersystem.backend.model.Vyapari;
import com.farmersystem.backend.repository.VyapariRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/farmers/vyapari")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class FarmerVyapariController {

    private final VyapariRepository vyapariRepository;

    @GetMapping
    public ResponseEntity<List<Vyapari>> list() {
        return ResponseEntity.ok(vyapariRepository.findAll());
    }
}