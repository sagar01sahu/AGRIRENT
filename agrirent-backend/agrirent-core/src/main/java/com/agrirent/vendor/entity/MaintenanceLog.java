package com.agrirent.vendor.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;
import java.time.LocalDate;

@Entity
@Table(name = "maintenance_logs")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MaintenanceLog {

    @Id
    @Column(length = 64)
    private String id;

    @Column(name = "fleet_asset_id", nullable = false, length = 64)
    private String fleetAssetId;

    @Column(name = "maintenance_type", nullable = false, length = 50)
    private String maintenanceType; // OIL_CHANGE, HYDRAULIC_INSPECTION, BLADE_REPLACEMENT, BATTERY_CHECK

    @Column(name = "service_date", nullable = false)
    private LocalDate serviceDate;

    @Column(name = "cost_inr")
    private Double costInr;

    @Column(columnDefinition = "TEXT")
    private String remarks;

    @Column(name = "serviced_by", length = 100)
    private String servicedBy;

    @Column(name = "created_at", nullable = false, updatable = false)
    @Builder.Default
    private Instant createdAt = Instant.now();
}
