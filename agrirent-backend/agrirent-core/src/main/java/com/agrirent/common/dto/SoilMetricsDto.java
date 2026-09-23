package com.agrirent.common.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SoilMetricsDto {
    private Double phLevel;
    private String nitrogen;   // LOW, MEDIUM, HIGH
    private String phosphorus; // LOW, MEDIUM, HIGH
    private String potassium;  // LOW, MEDIUM, HIGH
    private Double moisturePercentage;
    private Double organicCarbon;
}
