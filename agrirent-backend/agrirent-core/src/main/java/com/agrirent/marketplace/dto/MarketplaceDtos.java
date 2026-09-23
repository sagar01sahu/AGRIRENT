package com.agrirent.marketplace.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

public class MarketplaceDtos {

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CreateListingRequest {
        @NotBlank(message = "Farmer ID is required")
        private String farmerId;

        @NotBlank(message = "Crop name is required")
        private String cropName;

        @NotNull(message = "Quantity is required")
        @Positive
        private Double quantityQuintals;

        @NotNull(message = "Expected price is required")
        @Positive
        private Double expectedPricePerQuintal;

        private String harvestDate;
        private String zoneId;
        private String description;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CreateDemandRequest {
        @NotBlank(message = "Company name is required")
        private String companyName;

        @NotBlank(message = "Crop name is required")
        private String cropName;

        @NotNull(message = "Target quantity is required")
        @Positive
        private Double targetQuantityQuintals;

        @NotNull(message = "Offered price is required")
        @Positive
        private Double offeredPricePerQuintal;

        private String deliveryLocation;
        private String zoneId;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class PlaceBidRequest {
        @NotBlank(message = "Listing ID is required")
        private String listingId;

        @NotBlank(message = "Bidder ID is required")
        private String bidderId;

        private String bidderName;

        @NotNull(message = "Offered price is required")
        @Positive
        private Double offeredPricePerQuintal;

        @NotNull(message = "Quantity is required")
        @Positive
        private Double quantityQuintals;

        private String notes;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class UpdateBidStatusRequest {
        @NotBlank(message = "Status is required (ACCEPTED, REJECTED)")
        private String status;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class MandiPriceTickerDto {
        private String commodity;
        private String market;
        private String state;
        private Double minPrice;
        private Double maxPrice;
        private Double modalPrice;
        private String unit;
        private String lastUpdated;
        private String dataSource; // "e-NAM Feed (MOCK_DATA / SIMULATED)"
    }
}
