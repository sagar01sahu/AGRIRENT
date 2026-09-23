package com.agrirent.payment.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;

@Entity
@Table(name = "escrow_wallets")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class EscrowWallet {

    @Id
    @Column(length = 64)
    private String id;

    @Column(name = "booking_id", nullable = false, unique = true, length = 64)
    private String bookingId;

    @Column(name = "total_amount", nullable = false)
    private Double totalAmount;

    @Column(name = "vendor_amount", nullable = false)
    private Double vendorAmount;

    @Column(name = "platform_fee", nullable = false)
    private Double platformFee;

    @Column(nullable = false, length = 30)
    @Builder.Default
    private String status = "HELD"; // HELD, RELEASED, REFUNDED

    @Column(name = "released_at")
    private Instant releasedAt;

    @Column(name = "created_at", nullable = false, updatable = false)
    @Builder.Default
    private Instant createdAt = Instant.now();
}
