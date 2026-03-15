package com.farmersystem.backend.service.impl;

import com.farmersystem.backend.dto.schedule.DripScheduleResponse;
import com.farmersystem.backend.dto.schedule.SprayScheduleResponse;
import com.farmersystem.backend.model.*;
import com.farmersystem.backend.repository.*;
import com.farmersystem.backend.service.FarmerScheduleService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.Comparator;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class FarmerScheduleServiceImpl implements FarmerScheduleService {

    private final FarmerRepository farmerRepository;
    private final DripScheduleRepository dripScheduleRepository;
    private final SprayScheduleRepository sprayScheduleRepository;

    @Override
    public DripScheduleResponse getDripScheduleForFarmer(Long farmerId) {
        Farmer farmer = farmerRepository.findById(farmerId)
                .orElseThrow(() -> new RuntimeException("Farmer not found"));

        LocalDate today = LocalDate.now();

        List<DripSchedule> todayList =
                dripScheduleRepository.findByFarmerAndDate(farmer, today);

        List<DripSchedule> upcomingList =
                dripScheduleRepository.findByFarmerAndDateAfterOrderByDateAsc(
                        farmer, today);

        DripScheduleResponse resp = new DripScheduleResponse();

        resp.setToday(
                todayList.stream().map(ds -> {
                    DripScheduleResponse.TodayItem item = new DripScheduleResponse.TodayItem();
                    item.setBlock(ds.getBlockName());
                    item.setStartTime(ds.getStartTime());
                    item.setEndTime(ds.getEndTime());
                    item.setFertigation(ds.getFertigation());
                    return item;
                }).collect(Collectors.toList())
        );

        resp.setUpcoming(
                upcomingList.stream().map(ds -> {
                    DripScheduleResponse.UpcomingItem item = new DripScheduleResponse.UpcomingItem();
                    item.setDate(ds.getDate().toString());
                    item.setBlock(ds.getBlockName());
                    item.setStartTime(ds.getStartTime());
                    item.setEndTime(ds.getEndTime());
                    item.setFertigation(ds.getFertigation());
                    return item;
                }).collect(Collectors.toList())
        );

        return resp;
    }

    @Override
    public SprayScheduleResponse getSprayScheduleForFarmer(Long farmerId) {
        Farmer farmer = farmerRepository.findById(farmerId)
                .orElseThrow(() -> new RuntimeException("Farmer not found"));

        LocalDate today = LocalDate.now();

        List<SpraySchedule> todayList =
                sprayScheduleRepository.findByFarmerAndDate(farmer, today);

        List<SpraySchedule> future =
                sprayScheduleRepository.findByFarmerAndDateAfterOrderByDateAsc(
                        farmer, today);

        List<SpraySchedule> past =
                sprayScheduleRepository.findByFarmerAndDateBeforeOrderByDateDesc(
                        farmer, today);

        SprayScheduleResponse resp = new SprayScheduleResponse();

        sprayScheduleRepository
                .findTopByFarmerAndDateBeforeOrderByDateDesc(farmer, today)
                .ifPresent(s -> resp.setLast(toItem(s)));

        resp.setToday(todayList.stream().map(this::toItem).collect(Collectors.toList()));

        sprayScheduleRepository
                .findTopByFarmerAndDateAfterOrderByDateAsc(farmer, today)
                .ifPresent(s -> resp.setNext(toItem(s)));

        resp.setFuture(
                future.stream()
                        .sorted(Comparator.comparing(SpraySchedule::getDate))
                        .map(this::toItem)
                        .collect(Collectors.toList())
        );

        resp.setPast(
                past.stream()
                        .sorted(Comparator.comparing(SpraySchedule::getDate).reversed())
                        .map(this::toItem)
                        .collect(Collectors.toList())
        );

        return resp;
    }

    private SprayScheduleResponse.Item toItem(SpraySchedule s) {
        SprayScheduleResponse.Item item = new SprayScheduleResponse.Item();
        item.setDate(s.getDate().toString());
        item.setBlock(s.getBlockName());
        item.setType(s.getType());
        item.setProduct(s.getProduct());
        item.setDose(s.getDose());
        item.setWaterLitres(s.getWaterLitres());
        return item;
    }
}