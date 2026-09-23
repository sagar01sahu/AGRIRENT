package com.agrirent.catalog.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;

@Entity
@Table(name = "equipment")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Equipment {

    @Id
    @Column(length = 64)
    private String id;

    @Column(name = "vendor_id", nullable = false, length = 64)
    private String vendorId;

    @Column(name = "model_name", length = 120)
    private String modelName;

    @Column(nullable = false, length = 40)
    private String type; // TRACTOR, ROTAVATOR, DRONE, HARVESTER

    @Column(name = "base_hourly_rate", nullable = false)
    private Double baseHourlyRate;

    @Column(name = "acreage_factor", nullable = false)
    private Double acreageFactor;

    @Column(name = "zone_id", length = 64)
    private String zoneId;

    @Column(length = 20)
    @Builder.Default
    private String status = "AVAILABLE"; // AVAILABLE, IN_USE, MAINTENANCE

    @Column(name = "created_at", nullable = false, updatable = false)
    @Builder.Default
    private Instant createdAt = Instant.now();
}
