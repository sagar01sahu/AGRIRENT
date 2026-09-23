package com.agrirent.marketplace.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;

@Entity
@Table(name = "crop_listings")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CropListing {

    @Id
    @Column(length = 64)
    private String id;

    @Column(name = "farmer_id", nullable = false, length = 64)
    private String farmerId;

    @Column(name = "crop_name", nullable = false, length = 100)
    private String cropName; // Wheat, Basmati Rice, Mustard, Cotton

    @Column(name = "quantity_quintals", nullable = false)
    private Double quantityQuintals;

    @Column(name = "expected_price_per_quintal", nullable = false)
    private Double expectedPricePerQuintal;

    @Column(name = "harvest_date")
    private String harvestDate;

    @Column(name = "zone_id", length = 64)
    private String zoneId;

    @Column(nullable = false, length = 20)
    @Builder.Default
    private String status = "OPEN"; // OPEN, NEGOTIATING, SOLD, EXPIRED

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(name = "created_at", nullable = false, updatable = false)
    @Builder.Default
    private Instant createdAt = Instant.now();
}
