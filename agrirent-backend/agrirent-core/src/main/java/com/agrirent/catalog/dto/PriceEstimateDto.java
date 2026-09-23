package com.agrirent.catalog.dto;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

public class PriceEstimateDto {

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Request {
        @NotNull(message = "Equipment ID is required")
        private String equipmentId;
        @NotNull(message = "Hours duration is required")
        private Double hours;
        @NotNull(message = "Land size in acres is required")
        private Double landAcres;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Response {
        private String equipmentId;
        private Double baseHourlyRate;
        private Double hourlyCost;
        private Double acreageFactor;
        private Double acreageCost;
        private Double platformFee;
        private Double estimatedTotal;
    }
}
