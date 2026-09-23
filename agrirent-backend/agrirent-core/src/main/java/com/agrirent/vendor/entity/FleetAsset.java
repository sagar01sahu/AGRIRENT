package com.agrirent.vendor.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;

@Entity
@Table(name = "fleet_assets")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class FleetAsset {

    @Id
    @Column(length = 64)
    private String id;

    @Column(name = "vendor_id", nullable = false, length = 64)
    private String vendorId;

    @Column(name = "equipment_id", nullable = false, length = 64)
    private String equipmentId;

    @Column(name = "serial_number", nullable = false, unique = true, length = 100)
    private String serialNumber;

    @Column(name = "registration_no", length = 50)
    private String registrationNo;

    @Column(name = "telematics_device_id", length = 100)
    private String telematicsDeviceId;

    @Column(name = "operating_hours")
    @Builder.Default
    private Double operatingHours = 0.0;

    @Column(nullable = false, length = 30)
    @Builder.Default
    private String status = "OPERATIONAL"; // OPERATIONAL, UNDER_MAINTENANCE, DECOMMISSIONED

    @Column(name = "created_at", nullable = false, updatable = false)
    @Builder.Default
    private Instant createdAt = Instant.now();
}
