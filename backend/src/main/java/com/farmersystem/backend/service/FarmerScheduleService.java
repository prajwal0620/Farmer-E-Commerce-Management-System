package com.farmersystem.backend.service;

import com.farmersystem.backend.dto.schedule.DripScheduleResponse;
import com.farmersystem.backend.dto.schedule.SprayScheduleResponse;

public interface FarmerScheduleService {
    DripScheduleResponse getDripScheduleForFarmer(Long farmerId);
    SprayScheduleResponse getSprayScheduleForFarmer(Long farmerId);
}