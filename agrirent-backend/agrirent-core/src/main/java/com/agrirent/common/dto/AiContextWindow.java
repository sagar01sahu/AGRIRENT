package com.agrirent.common.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AiContextWindow {
    @JsonProperty("farmer_id")
    private String farmerId;

    @JsonProperty("preferred_lang")
    private String preferredLang;

    @JsonProperty("current_query")
    private String currentQuery;

    @JsonProperty("active_booking_summary")
    private Map<String, Object> activeBookingSummary;

    @JsonProperty("soil_profile_summary")
    private SoilMetricsDto soilProfileSummary;

    @JsonProperty("recent_orders_summary")
    private List<Map<String, Object>> recentOrdersSummary;

    @JsonProperty("recent_marketplace_activity")
    private List<Map<String, Object>> recentMarketplaceActivity;

    @JsonProperty("retrieved_advisory_snippets")
    private List<Map<String, Object>> retrievedAdvisorySnippets;

    @JsonProperty("context_window_built_at")
    private String contextWindowBuiltAt;
}
