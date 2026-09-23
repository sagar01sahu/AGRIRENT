package com.agrirent.payment.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

public class PaymentDtos {

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class InitiatePaymentRequest {
        @NotBlank(message = "Booking ID is required")
        private String bookingId;

        @NotBlank(message = "Farmer ID is required")
        private String farmerId;

        @NotBlank(message = "Vendor ID is required")
        private String vendorId;

        @NotNull(message = "Amount is required")
        @Positive
        private Double amount;

        private String paymentMethod; // UPI, CARD, NETBANKING
        private String idempotencyKey;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class PaymentInitiationResponse {
        private String transactionId;
        private String bookingId;
        private Double amount;
        private String currency;
        private String gatewayOrderId;
        private String paymentStatus;
        private String escrowStatus;
        private String checkoutUrl;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class VerifyPaymentRequest {
        @NotBlank(message = "Transaction ID is required")
        private String transactionId;

        @NotBlank(message = "Gateway payment ID is required")
        private String gatewayPaymentId;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ReleaseEscrowRequest {
        @NotBlank(message = "Booking ID is required")
        private String bookingId;
    }
}
