package com.agrirent.order.entity;

import com.agrirent.common.dto.BookingStatus;
import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;
import java.time.LocalDate;

@Entity
@Table(
        name = "bookings",
        uniqueConstraints = {
                @UniqueConstraint(name = "uk_equipment_date_slot", columnNames = {"equipment_id", "booking_date", "slot_id"})
        },
        indexes = {
                @Index(name = "idx_booking_farmer", columnList = "farmer_id"),
                @Index(name = "idx_booking_vendor", columnList = "vendor_id"),
                @Index(name = "idx_booking_status", columnList = "status")
        }
)
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Booking {

    @Id
    @Column(length = 64)
    private String id;

    @Column(name = "farmer_id", nullable = false, length = 64)
    private String farmerId;

    @Column(name = "vendor_id", nullable = false, length = 64)
    private String vendorId;

    @Column(name = "equipment_id", nullable = false, length = 64)
    private String equipmentId;

    @Column(name = "operator_id", length = 64)
    private String operatorId;

    @Column(name = "service_type", nullable = false, length = 40)
    private String serviceType; // TRACTOR_RENTAL, SOIL_TEST, WATER_DRONE

    @Column(name = "land_acres", nullable = false)
    private Double landAcres;

    @Column(name = "booking_date", nullable = false)
    private LocalDate bookingDate;

    @Column(name = "slot_id", nullable = false, length = 32)
    private String slotId; // e.g. "SLOT_08_12", "SLOT_13_17"

    @Column(name = "estimated_cost", nullable = false)
    private Double estimatedCost;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    @Builder.Default
    private BookingStatus status = BookingStatus.PENDING_SLOT_CHECK;

    @Column(name = "zone_id", length = 64)
    private String zoneId;

    @Column(name = "notes", columnDefinition = "TEXT")
    private String notes;

    @Column(name = "created_at", nullable = false, updatable = false)
    @Builder.Default
    private Instant createdAt = Instant.now();

    @Column(name = "updated_at")
    @Builder.Default
    private Instant updatedAt = Instant.now();
}
