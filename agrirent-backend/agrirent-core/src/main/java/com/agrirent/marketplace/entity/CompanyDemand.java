package com.agrirent.marketplace.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;

@Entity
@Table(name = "company_demands")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CompanyDemand {

    @Id
    @Column(length = 64)
    private String id;

    @Column(name = "company_name", nullable = false, length = 150)
    private String companyName;

    @Column(name = "crop_name", nullable = false, length = 100)
    private String cropName;

    @Column(name = "target_quantity_quintals", nullable = false)
    private Double targetQuantityQuintals;

    @Column(name = "offered_price_per_quintal", nullable = false)
    private Double offeredPricePerQuintal;

    @Column(name = "delivery_location", length = 200)
    private String deliveryLocation;

    @Column(name = "zone_id", length = 64)
    private String zoneId;

    @Column(nullable = false, length = 20)
    @Builder.Default
    private String status = "ACTIVE"; // ACTIVE, FULFILLED, CLOSED

    @Column(name = "created_at", nullable = false, updatable = false)
    @Builder.Default
    private Instant createdAt = Instant.now();
}
