package com.farmersystem.backend.dto.schedule;

import lombok.Data;

import java.util.List;

@Data
public class DripScheduleResponse {

    @Data
    public static class TodayItem {
        private String block;
        private String startTime;
        private String endTime;
        private boolean fertigation;
    }

    @Data
    public static class UpcomingItem {
        private String date;
        private String block;
        private String startTime;
        private String endTime;
        private boolean fertigation;
    }

    private List<TodayItem> today;
    private List<UpcomingItem> upcoming;
}