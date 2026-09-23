package com.agrirent.vendor.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

public class VendorDtos {

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CreateOperatorRequest {
        @NotBlank(message = "Vendor ID is required")
        private String vendorId;

        @NotBlank(message = "Full name is required")
        private String fullName;

        @NotBlank(message = "Phone number is required")
        private String phone;

        private String licenseNumber;
        private String specialization;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CreateFleetAssetRequest {
        @NotBlank(message = "Vendor ID is required")
        private String vendorId;

        @NotBlank(message = "Equipment ID is required")
        private String equipmentId;

        @NotBlank(message = "Serial number is required")
        private String serialNumber;

        private String registrationNo;
        private String telematicsDeviceId;
        private Double operatingHours;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class AddMaintenanceLogRequest {
        @NotBlank(message = "Fleet asset ID is required")
        private String fleetAssetId;

        @NotBlank(message = "Maintenance type is required")
        private String maintenanceType;

        @NotNull(message = "Service date is required")
        private LocalDate serviceDate;

        private Double costInr;
        private String remarks;
        private String servicedBy;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class AssignOperatorRequest {
        @NotBlank(message = "Operator ID is required")
        private String operatorId;

        @NotBlank(message = "Booking ID is required")
        private String bookingId;
    }
}
