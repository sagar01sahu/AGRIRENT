package com.agrirent.catalog.repository;

import com.agrirent.catalog.entity.Equipment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface EquipmentRepository extends JpaRepository<Equipment, String> {
    List<Equipment> findByType(String type);
    List<Equipment> findByVendorId(String vendorId);
    List<Equipment> findByZoneId(String zoneId);
}
