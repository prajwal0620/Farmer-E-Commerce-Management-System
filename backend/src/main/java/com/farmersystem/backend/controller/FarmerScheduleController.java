package com.farmersystem.backend.controller;

import com.farmersystem.backend.dto.schedule.DripScheduleResponse;
import com.farmersystem.backend.dto.schedule.SprayScheduleResponse;
import com.farmersystem.backend.service.FarmerScheduleService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/farmers/{farmerId}")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class FarmerScheduleController {

    private final FarmerScheduleService farmerScheduleService;

    @GetMapping("/drip-schedule")
    public ResponseEntity<DripScheduleResponse> getDripSchedule(
            @PathVariable Long farmerId
    ) {
        return ResponseEntity.ok(
                farmerScheduleService.getDripScheduleForFarmer(farmerId));
    }

    @GetMapping("/spray-schedule")
    public ResponseEntity<SprayScheduleResponse> getSpraySchedule(
            @PathVariable Long farmerId
    ) {
        return ResponseEntity.ok(
                farmerScheduleService.getSprayScheduleForFarmer(farmerId));
    }
}