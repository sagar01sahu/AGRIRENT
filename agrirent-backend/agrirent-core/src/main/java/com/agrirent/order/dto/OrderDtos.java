package com.agrirent.order.dto;

import com.agrirent.common.dto.BookingStatus;
import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

public class OrderDtos {

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CreateBookingRequest {
        @NotBlank(message = "Farmer ID is required")
        private String farmerId;

        @NotBlank(message = "Vendor ID is required")
        private String vendorId;

        @NotBlank(message = "Equipment ID is required")
        private String equipmentId;

        @NotBlank(message = "Service type is required (e.g. TRACTOR_RENTAL, SOIL_TEST, WATER_DRONE)")
        private String serviceType;

        @NotNull(message = "Land acres is required")
        @Positive(message = "Land acres must be greater than 0")
        private Double landAcres;

        @NotNull(message = "Booking date is required")
        @FutureOrPresent(message = "Booking date cannot be in the past")
        private LocalDate bookingDate;

        @NotBlank(message = "Slot ID is required (e.g. SLOT_08_12, SLOT_13_17)")
        private String slotId;

        @NotNull(message = "Estimated cost is required")
        private Double estimatedCost;

        private String zoneId;
        private String notes;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class UpdateStatusRequest {
        @NotNull(message = "Target status is required")
        private BookingStatus status;
        private String operatorId;
    }
}
