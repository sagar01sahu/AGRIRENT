package com.agrirent.order.repository;

import com.agrirent.order.entity.Booking;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface BookingRepository extends JpaRepository<Booking, String> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT b FROM Booking b WHERE b.id = :id")
    Optional<Booking> findByIdForUpdate(@Param("id") String id);

    boolean existsByEquipmentIdAndBookingDateAndSlotId(String equipmentId, LocalDate bookingDate, String slotId);

    List<Booking> findByFarmerIdOrderByCreatedAtDesc(String farmerId);

    List<Booking> findByVendorIdOrderByCreatedAtDesc(String vendorId);

    List<Booking> findTop5ByFarmerIdOrderByCreatedAtDesc(String farmerId);
}
