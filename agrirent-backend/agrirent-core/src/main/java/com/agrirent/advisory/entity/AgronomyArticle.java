package com.agrirent.advisory.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;

@Entity
@Table(name = "agronomy_articles")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AgronomyArticle {

    @Id
    @Column(length = 64)
    private String id;

    @Column(nullable = false, length = 200)
    private String title;

    @Column(name = "crop_tag", nullable = false, length = 100)
    private String cropTag; // Wheat, Rice, Mustard, Cotton, General

    @Column(name = "zone_tag", length = 100)
    private String zoneTag; // Punjab, Haryana, Rajasthan, All

    @Column(nullable = false, length = 50)
    private String category; // PEST_CONTROL, IRRIGATION, FERTIGATION, WEATHER_ALERT

    @Column(nullable = false, columnDefinition = "TEXT")
    private String content;

    @Column(name = "author_org", length = 150)
    private String authorOrg; // ICAR, PAU Ludhiana, AgriRent Agronomy Desk

    @Column(name = "created_at", nullable = false, updatable = false)
    @Builder.Default
    private Instant createdAt = Instant.now();
}
