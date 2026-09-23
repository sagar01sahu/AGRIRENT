package com.agrirent.notification.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

public class NotificationDtos {

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SendNotificationRequest {
        @NotBlank(message = "Recipient ID is required")
        private String recipientId;

        @NotBlank(message = "Title is required")
        private String title;

        @NotBlank(message = "Message body is required")
        private String message;

        private String channel; // SMS, WHATSAPP, IN_APP
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class NotificationItem {
        private String id;
        private String recipientId;
        private String title;
        private String message;
        private String channel;
        private String status; // SENT, DELIVERED
        private Instant timestamp;
    }
}
