package com.agrirent.vendor.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;

@Entity
@Table(name = "operators")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Operator {

    @Id
    @Column(length = 64)
    private String id;

    @Column(name = "vendor_id", nullable = false, length = 64)
    private String vendorId;

    @Column(nullable = false, length = 100)
    private String fullName;

    @Column(nullable = false, length = 20)
    private String phone;

    @Column(name = "license_number", length = 50)
    private String licenseNumber;

    @Column(name = "specialization", length = 100)
    private String specialization; // TRACTOR, HARVESTER, DRONE_PILOT, SOIL_ANALYST

    @Column(nullable = false, length = 20)
    @Builder.Default
    private String status = "AVAILABLE"; // AVAILABLE, ON_DUTY, ON_LEAVE

    @Column(name = "created_at", nullable = false, updatable = false)
    @Builder.Default
    private Instant createdAt = Instant.now();
}
