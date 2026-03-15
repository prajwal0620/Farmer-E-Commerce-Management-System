package com.farmersystem.backend.repository;

import com.farmersystem.backend.model.Farmer;
import com.farmersystem.backend.model.PlantationRecord;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PlantationRecordRepository extends JpaRepository<PlantationRecord, Long> {
    List<PlantationRecord> findByFarmerOrderByPlantingDateDesc(Farmer farmer);
}
