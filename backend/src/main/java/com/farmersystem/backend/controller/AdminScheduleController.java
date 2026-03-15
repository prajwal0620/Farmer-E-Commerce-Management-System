package com.farmersystem.backend.controller;

import com.farmersystem.backend.model.DripSchedule;
import com.farmersystem.backend.model.Farmer;
import com.farmersystem.backend.model.SpraySchedule;
import com.farmersystem.backend.repository.DripScheduleRepository;
import com.farmersystem.backend.repository.FarmerRepository;
import com.farmersystem.backend.repository.SprayScheduleRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

/**
 * Admin endpoints to assign drip/spray schedules to a specific farmer.
 */
@RestController
@RequestMapping("/api/admin/farmers/{farmerId}")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class AdminScheduleController {

    private final FarmerRepository farmerRepository;
    private final DripScheduleRepository dripScheduleRepository;
    private final SprayScheduleRepository sprayScheduleRepository;

    private Farmer getFarmerOrThrow(Long farmerId) {
        return farmerRepository.findById(farmerId)
                .orElseThrow(() -> new RuntimeException("Farmer not found with id: " + farmerId));
    }

    // ------------------ DRIP SCHEDULE ------------------

    /**
     * Admin assigns a drip schedule to a farmer.
     * POST /api/admin/farmers/{farmerId}/drip-schedule
     *
     * Body JSON example:
     * {
     *   "blockName": "Block A",
     *   "date": "2025-02-10",
     *   "startTime": "06:00",
     *   "endTime": "08:00",
     *   "fertigation": true
     * }
     */
    @PostMapping("/drip-schedule")
    public ResponseEntity<DripSchedule> createDripSchedule(
            @PathVariable("farmerId") Long farmerId,
            @RequestBody DripSchedule body
    ) {
        Farmer farmer = getFarmerOrThrow(farmerId);

        if (body.getDate() == null) {
            body.setDate(LocalDate.now());
        }

        body.setId(null);
        body.setFarmer(farmer);

        DripSchedule saved = dripScheduleRepository.save(body);
        return ResponseEntity.ok(saved);
    }

    // ------------------ SPRAY SCHEDULE ------------------

    /**
     * Admin assigns a spray schedule to a farmer.
     * POST /api/admin/farmers/{farmerId}/spray-schedule
     *
     * Body JSON example:
     * {
     *   "date": "2025-02-15",
     *   "blockName": "Block B",
     *   "type": "fungal",
     *   "product": "Fungal Shield",
     *   "dose": "2 ml per litre",
     *   "waterLitres": 200,
     *   "note": "optional"
     * }
     */
    @PostMapping("/spray-schedule")
    public ResponseEntity<SpraySchedule> createSpraySchedule(
            @PathVariable("farmerId") Long farmerId,
            @RequestBody SpraySchedule body
    ) {
        Farmer farmer = getFarmerOrThrow(farmerId);

        if (body.getDate() == null) {
            body.setDate(LocalDate.now());
        }

        body.setId(null);
        body.setFarmer(farmer);

        SpraySchedule saved = sprayScheduleRepository.save(body);
        return ResponseEntity.ok(saved);
    }
}