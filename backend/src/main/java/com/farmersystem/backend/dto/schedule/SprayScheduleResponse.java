package com.farmersystem.backend.dto.schedule;

import lombok.Data;

import java.util.List;

@Data
public class SprayScheduleResponse {

    @Data
    public static class Item {
        private String date;
        private String block;
        private String type;
        private String product;
        private String dose;
        private int waterLitres;
    }

    private Item last;
    private List<Item> today;
    private Item next;
    private List<Item> future;
    private List<Item> past;
}