package com.agrirent.common.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdvisoryReadyEvent {
    @JsonProperty("event_id")
    private String eventId;

    @JsonProperty("event_type")
    @Builder.Default
    private String eventType = "ADVISORY_READY";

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
        @JsonProperty("farmer_id")
        private String farmerId;

        @JsonProperty("zone_id")
        private String zoneId;

        @JsonProperty("advisory_type")
        private String advisoryType;

        @JsonProperty("summary_text")
        private String summaryText;

        @JsonProperty("valid_until")
        private String validUntil;
    }
}
