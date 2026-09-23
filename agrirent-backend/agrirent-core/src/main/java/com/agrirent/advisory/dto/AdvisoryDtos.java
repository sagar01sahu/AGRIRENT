package com.agrirent.advisory.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

public class AdvisoryDtos {

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CreateArticleRequest {
        @NotBlank(message = "Title is required")
        private String title;

        @NotBlank(message = "Crop tag is required")
        private String cropTag;

        private String zoneTag;

        @NotBlank(message = "Category is required")
        private String category;

        @NotBlank(message = "Content is required")
        private String content;

        private String authorOrg;
    }
}
