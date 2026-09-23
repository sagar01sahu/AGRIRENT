package com.agrirent.order.service;

import com.agrirent.common.dto.BookingStatus;
import com.agrirent.common.dto.OrderCompletedEvent;
import com.agrirent.common.exception.ResourceNotFoundException;
import com.agrirent.common.exception.SlotConflictException;
import com.agrirent.order.dto.OrderDtos.CreateBookingRequest;
import com.agrirent.order.dto.OrderDtos.UpdateStatusRequest;
import com.agrirent.order.entity.Booking;
import com.agrirent.order.repository.BookingRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class OrderService {

    private final BookingRepository bookingRepository;
    private final ApplicationEventPublisher eventPublisher;

    @Transactional
    public Booking createBooking(CreateBookingRequest request) {
        // Race condition safe check: verify slot availability
        if (bookingRepository.existsByEquipmentIdAndBookingDateAndSlotId(
                request.getEquipmentId(), request.getBookingDate(), request.getSlotId())) {
            throw new SlotConflictException("SLOT_FULL: Please choose another time slot.");
        }

        String bookingId = "ord_" + UUID.randomUUID().toString().substring(0, 8);

        Booking booking = Booking.builder()
                .id(bookingId)
                .farmerId(request.getFarmerId())
                .vendorId(request.getVendorId())
                .equipmentId(request.getEquipmentId())
                .serviceType(request.getServiceType())
                .landAcres(request.getLandAcres())
                .bookingDate(request.getBookingDate())
                .slotId(request.getSlotId())
                .estimatedCost(request.getEstimatedCost())
                .status(BookingStatus.CONFIRMED)
                .zoneId(request.getZoneId())
                .notes(request.getNotes())
                .createdAt(Instant.now())
                .updatedAt(Instant.now())
                .build();

        try {
            return bookingRepository.save(booking);
        } catch (Exception e) {
            log.error("DB Constraint violation on booking slot: {}", e.getMessage());
            throw new SlotConflictException("SLOT_FULL: Please choose another time slot.");
        }
    }

    public Booking getBookingById(String id) {
        return bookingRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found with id: " + id));
    }

    public List<Booking> getBookingsByFarmer(String farmerId) {
        return bookingRepository.findByFarmerIdOrderByCreatedAtDesc(farmerId);
    }

    public List<Booking> getRecentBookingsByFarmer(String farmerId) {
        return bookingRepository.findTop5ByFarmerIdOrderByCreatedAtDesc(farmerId);
    }

    public List<Booking> getBookingsByVendor(String vendorId) {
        return bookingRepository.findByVendorIdOrderByCreatedAtDesc(vendorId);
    }

    @Transactional
    public Booking updateBookingStatus(String bookingId, UpdateStatusRequest request) {
        Booking booking = bookingRepository.findByIdForUpdate(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found: " + bookingId));

        validateFsmTransition(booking.getStatus(), request.getStatus());

        booking.setStatus(request.getStatus());
        booking.setUpdatedAt(Instant.now());
        if (request.getOperatorId() != null && !request.getOperatorId().isBlank()) {
            booking.setOperatorId(request.getOperatorId());
        }

        Booking updated = bookingRepository.save(booking);

        // On COMPLETED -> Publish internal spring event
        if (request.getStatus() == BookingStatus.COMPLETED) {
            publishOrderCompletedEvent(updated);
        }

        return updated;
    }

    private void validateFsmTransition(BookingStatus current, BookingStatus next) {
        boolean valid = switch (current) {
            case PENDING_SLOT_CHECK -> next == BookingStatus.CONFIRMED || next == BookingStatus.CANCELLED;
            case CONFIRMED -> next == BookingStatus.ASSIGNED || next == BookingStatus.CANCELLED;
            case ASSIGNED -> next == BookingStatus.IN_PROGRESS || next == BookingStatus.CANCELLED;
            case IN_PROGRESS -> next == BookingStatus.COMPLETED || next == BookingStatus.CANCELLED;
            case COMPLETED, CANCELLED -> false; // Terminal states
        };

        if (!valid) {
            throw new IllegalStateException("Invalid state transition from " + current + " to " + next);
        }
    }

    private void publishOrderCompletedEvent(Booking booking) {
        Map<String, Object> soilMetrics = new HashMap<>();
        soilMetrics.put("ph_level", 6.8);
        soilMetrics.put("nitrogen", "MEDIUM");
        soilMetrics.put("phosphorus", "HIGH");
        soilMetrics.put("potassium", "MEDIUM");

        OrderCompletedEvent.Payload payload = OrderCompletedEvent.Payload.builder()
                .orderId(booking.getId())
                .farmerId(booking.getFarmerId())
                .vendorId(booking.getVendorId())
                .serviceType(booking.getServiceType())
                .zoneId(booking.getZoneId())
                .soilMetrics(soilMetrics)
                .build();

        OrderCompletedEvent event = OrderCompletedEvent.builder()
                .eventId("evt_" + UUID.randomUUID().toString().substring(0, 8))
                .eventType("ORDER_COMPLETED")
                .timestamp(Instant.now().toString())
                .payload(payload)
                .build();

        log.info("Publishing internal order.completed event: id={} orderId={}", event.getEventId(), booking.getId());
        eventPublisher.publishEvent(event);
    }
}
