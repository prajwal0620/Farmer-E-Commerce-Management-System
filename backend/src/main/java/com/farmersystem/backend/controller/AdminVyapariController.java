package com.farmersystem.backend.controller;

import com.farmersystem.backend.model.Vyapari;
import com.farmersystem.backend.repository.VyapariRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/vyapari")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class AdminVyapariController {

    private final VyapariRepository vyapariRepository;

    @PostMapping
    public ResponseEntity<Vyapari> save(@RequestBody Vyapari v) {
        return ResponseEntity.ok(vyapariRepository.save(v));
    }

    @GetMapping
    public ResponseEntity<List<Vyapari>> getAll() {
        return ResponseEntity.ok(vyapariRepository.findAll());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        vyapariRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}