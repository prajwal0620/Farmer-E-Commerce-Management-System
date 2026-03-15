package com.farmersystem.backend.repository;

import com.farmersystem.backend.model.DripSchedule;
import com.farmersystem.backend.model.Farmer;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;

public interface DripScheduleRepository extends JpaRepository<DripSchedule, Long> {

    List<DripSchedule> findByFarmerAndDate(Farmer farmer, LocalDate date);

    List<DripSchedule> findByFarmerAndDateAfterOrderByDateAsc(
            Farmer farmer, LocalDate date
    );
}