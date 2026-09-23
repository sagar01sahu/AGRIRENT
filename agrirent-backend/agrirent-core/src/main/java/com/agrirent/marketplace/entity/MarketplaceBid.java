package com.agrirent.marketplace.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;

@Entity
@Table(name = "marketplace_bids")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MarketplaceBid {

    @Id
    @Column(length = 64)
    private String id;

    @Column(name = "listing_id", nullable = false, length = 64)
    private String listingId;

    @Column(name = "bidder_id", nullable = false, length = 64)
    private String bidderId;

    @Column(name = "bidder_name", length = 100)
    private String bidderName;

    @Column(name = "offered_price_per_quintal", nullable = false)
    private Double offeredPricePerQuintal;

    @Column(name = "quantity_quintals", nullable = false)
    private Double quantityQuintals;

    @Column(nullable = false, length = 20)
    @Builder.Default
    private String status = "PENDING"; // PENDING, ACCEPTED, REJECTED, WITHDRAWN

    @Column(columnDefinition = "TEXT")
    private String notes;

    @Column(name = "created_at", nullable = false, updatable = false)
    @Builder.Default
    private Instant createdAt = Instant.now();
}
