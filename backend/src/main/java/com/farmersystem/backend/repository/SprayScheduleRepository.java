package com.farmersystem.backend.repository;

import com.farmersystem.backend.model.SpraySchedule;
import com.farmersystem.backend.model.Farmer;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface SprayScheduleRepository extends JpaRepository<SpraySchedule, Long> {

    List<SpraySchedule> findByFarmerAndDate(Farmer farmer, LocalDate date);

    List<SpraySchedule> findByFarmerAndDateAfterOrderByDateAsc(
            Farmer farmer, LocalDate date
    );

    List<SpraySchedule> findByFarmerAndDateBeforeOrderByDateDesc(
            Farmer farmer, LocalDate date
    );

    Optional<SpraySchedule> findTopByFarmerAndDateBeforeOrderByDateDesc(
            Farmer farmer, LocalDate date
    );

    Optional<SpraySchedule> findTopByFarmerAndDateAfterOrderByDateAsc(
            Farmer farmer, LocalDate date
    );
}