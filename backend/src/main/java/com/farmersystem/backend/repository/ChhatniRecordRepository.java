package com.farmersystem.backend.repository;

import com.farmersystem.backend.model.*;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ChhatniRecordRepository extends JpaRepository<ChhatniRecord, Long> {
    List<ChhatniRecord> findByFarmerOrderByDateDesc(Farmer farmer);
}

