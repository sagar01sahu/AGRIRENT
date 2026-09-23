package com.agrirent.vendor.service;

import com.agrirent.common.exception.ResourceNotFoundException;
import com.agrirent.vendor.dto.VendorDtos.*;
import com.agrirent.vendor.entity.FleetAsset;
import com.agrirent.vendor.entity.MaintenanceLog;
import com.agrirent.vendor.entity.Operator;
import com.agrirent.vendor.repository.FleetAssetRepository;
import com.agrirent.vendor.repository.MaintenanceLogRepository;
import com.agrirent.vendor.repository.OperatorRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class VendorService {

    private final OperatorRepository operatorRepository;
    private final FleetAssetRepository fleetAssetRepository;
    private final MaintenanceLogRepository maintenanceLogRepository;

    @Transactional
    public Operator createOperator(CreateOperatorRequest request) {
        Operator operator = Operator.builder()
                .id("op_" + UUID.randomUUID().toString().substring(0, 8))
                .vendorId(request.getVendorId())
                .fullName(request.getFullName())
                .phone(request.getPhone())
                .licenseNumber(request.getLicenseNumber())
                .specialization(request.getSpecialization())
                .status("AVAILABLE")
                .createdAt(Instant.now())
                .build();
        return operatorRepository.save(operator);
    }

    public List<Operator> getOperatorsByVendor(String vendorId) {
        return operatorRepository.findByVendorId(vendorId);
    }

    @Transactional
    public Operator assignOperator(AssignOperatorRequest request) {
        Operator operator = operatorRepository.findById(request.getOperatorId())
                .orElseThrow(() -> new ResourceNotFoundException("Operator not found: " + request.getOperatorId()));

        operator.setStatus("ON_DUTY");
        log.info("Assigned operator {} to booking {}", operator.getId(), request.getBookingId());
        return operatorRepository.save(operator);
    }

    @Transactional
    public FleetAsset createFleetAsset(CreateFleetAssetRequest request) {
        FleetAsset asset = FleetAsset.builder()
                .id("flt_" + UUID.randomUUID().toString().substring(0, 8))
                .vendorId(request.getVendorId())
                .equipmentId(request.getEquipmentId())
                .serialNumber(request.getSerialNumber())
                .registrationNo(request.getRegistrationNo())
                .telematicsDeviceId(request.getTelematicsDeviceId())
                .operatingHours(request.getOperatingHours() != null ? request.getOperatingHours() : 0.0)
                .status("OPERATIONAL")
                .createdAt(Instant.now())
                .build();
        return fleetAssetRepository.save(asset);
    }

    public List<FleetAsset> getFleetByVendor(String vendorId) {
        return fleetAssetRepository.findByVendorId(vendorId);
    }

    @Transactional
    public MaintenanceLog addMaintenanceLog(AddMaintenanceLogRequest request) {
        MaintenanceLog logEntry = MaintenanceLog.builder()
                .id("mnt_" + UUID.randomUUID().toString().substring(0, 8))
                .fleetAssetId(request.getFleetAssetId())
                .maintenanceType(request.getMaintenanceType())
                .serviceDate(request.getServiceDate())
                .costInr(request.getCostInr())
                .remarks(request.getRemarks())
                .servicedBy(request.getServicedBy())
                .createdAt(Instant.now())
                .build();
        return maintenanceLogRepository.save(logEntry);
    }

    public List<MaintenanceLog> getMaintenanceLogs(String fleetAssetId) {
        return maintenanceLogRepository.findByFleetAssetId(fleetAssetId);
    }
}
