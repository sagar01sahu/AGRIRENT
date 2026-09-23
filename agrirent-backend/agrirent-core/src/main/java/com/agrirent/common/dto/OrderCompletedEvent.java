package com.agrirent.common.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class OrderCompletedEvent {
    @JsonProperty("event_id")
    private String eventId;

    @JsonProperty("event_type")
    @Builder.Default
    private String eventType = "ORDER_COMPLETED";

    @JsonProperty("timestamp")
    @Builder.Default
    private String timestamp = Instant.now().toString();

    @JsonProperty("payload")
    private Payload payload;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Payload {
        @JsonProperty("order_id")
        private String orderId;

        @JsonProperty("farmer_id")
        private String farmerId;

        @JsonProperty("vendor_id")
        private String vendorId;

        @JsonProperty("service_type")
        private String serviceType;

        @JsonProperty("zone_id")
        private String zoneId;

        @JsonProperty("soil_metrics")
        private Map<String, Object> soilMetrics;
    }
}
