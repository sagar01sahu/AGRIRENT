package com.agrirent.ai.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;

@Entity
@Table(name = "vector_documents")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class VectorDocument {

    @Id
    @Column(length = 64)
    private String id;

    @Column(name = "doc_type", nullable = false, length = 50)
    private String docType; // AGRONOMY_ARTICLE, EQUIPMENT_MANUAL, SOIL_GUIDE

    @Column(nullable = false, length = 200)
    private String title;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String content;

    @Column(name = "crop_tag", length = 50)
    private String cropTag;

    @Column(name = "zone_id", length = 64)
    private String zoneId;

    // Vector embedding stored as float array string or vector column
    @Column(name = "embedding_preview", columnDefinition = "TEXT")
    private String embeddingPreview;

    @Column(name = "created_at", nullable = false, updatable = false)
    @Builder.Default
    private Instant createdAt = Instant.now();
}
