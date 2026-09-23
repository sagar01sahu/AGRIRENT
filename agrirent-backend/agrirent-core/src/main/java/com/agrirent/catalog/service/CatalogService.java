package com.agrirent.catalog.service;

import com.agrirent.catalog.dto.PriceEstimateDto;
import com.agrirent.catalog.entity.Equipment;
import com.agrirent.catalog.entity.ServicePackage;
import com.agrirent.catalog.repository.EquipmentRepository;
import com.agrirent.catalog.repository.ServicePackageRepository;
import com.agrirent.common.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class CatalogService {

    private final EquipmentRepository equipmentRepository;
    private final ServicePackageRepository servicePackageRepository;

    private static final double PLATFORM_FEE = 150.0; // Flat INR platform fee

    public List<Equipment> getEquipmentList(String type, String zoneId) {
        if (type != null && !type.isBlank()) {
            return equipmentRepository.findByType(type.toUpperCase());
        }
        if (zoneId != null && !zoneId.isBlank()) {
            return equipmentRepository.findByZoneId(zoneId);
        }
        return equipmentRepository.findAll();
    }

    public Equipment getEquipmentById(String id) {
        return equipmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Equipment not found: " + id));
    }

    @Transactional
    public Equipment saveEquipment(Equipment equipment) {
        if (equipment.getId() == null || equipment.getId().isBlank()) {
            equipment.setId("eq_" + UUID.randomUUID().toString().substring(0, 8));
        }
        return equipmentRepository.save(equipment);
    }

    public List<ServicePackage> getAllPackages() {
        return servicePackageRepository.findAll();
    }

    /**
     * Mandatory Pricing formula:
     * Estimated Total = (base_hourly_rate * hours) + (acreage_factor * land_size) + platform_fee
     */
    public PriceEstimateDto.Response calculatePriceEstimate(PriceEstimateDto.Request request) {
        Equipment equipment = getEquipmentById(request.getEquipmentId());

        double hourlyCost = equipment.getBaseHourlyRate() * request.getHours();
        double acreageCost = equipment.getAcreageFactor() * request.getLandAcres();
        double total = hourlyCost + acreageCost + PLATFORM_FEE;

        return PriceEstimateDto.Response.builder()
                .equipmentId(equipment.getId())
                .baseHourlyRate(equipment.getBaseHourlyRate())
                .hourlyCost(hourlyCost)
                .acreageFactor(equipment.getAcreageFactor())
                .acreageCost(acreageCost)
                .platformFee(PLATFORM_FEE)
                .estimatedTotal(Math.round(total * 100.0) / 100.0)
                .build();
    }
}
