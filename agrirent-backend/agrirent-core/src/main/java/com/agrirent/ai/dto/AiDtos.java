package com.agrirent.ai.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.Map;

public class AiDtos {

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ChatRequest {
        @NotBlank(message = "Prompt is required")
        private String prompt;

        private String farmerId;
        private String zoneId;
        private String preferredLang; // "en", "hi", "pa"
        private String conversationId;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ChatResponse {
        private String conversationId;
        private String response;
        private String language;
        private List<String> sourceCitations;
        private ContextPreview contextUsed;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ContextPreview {
        private String farmerId;
        private String landSummary;
        private String soilType;
        private String weatherSnapshot;
        private List<String> recentBookings;
        private List<String> retrievedKnowledgeDocs;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CropDiagnosisRequest {
        @NotBlank(message = "Image base64 or URL is required")
        private String imageBase64;

        private String cropType;
        private String farmerId;
        private String symptoms;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CropDiagnosisResponse {
        private String detectedDisease;
        private Double confidenceScore;
        private String severity;
        private String recommendedTreatment;
        private String recommendedEquipment; // e.g. "eq_drone_sprayer"
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class EquipmentRecommendationRequest {
        private Double landAcres;
        private String cropName;
        private String operationStage; // SOWING, WEEDING, HARVESTING, SPRAYING
        private String zoneId;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class EquipmentRecommendationResponse {
        private String recommendedEquipmentType;
        private String recommendedEquipmentId;
        private Double estimatedHours;
        private Double estimatedCost;
        private String rationale;
    }
}
