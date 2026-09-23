package com.agrirent.vendor.controller;

import com.agrirent.common.dto.ApiResponse;
import com.agrirent.vendor.dto.VendorDtos.*;
import com.agrirent.vendor.entity.FleetAsset;
import com.agrirent.vendor.entity.MaintenanceLog;
import com.agrirent.vendor.entity.Operator;
import com.agrirent.vendor.service.VendorService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/vendor")
@RequiredArgsConstructor
@Tag(name = "Vendor & Fleet Management API", description = "Operator profiles, machinery fleet onboarding, and maintenance logs")
public class VendorController {

    private final VendorService vendorService;

    @PostMapping("/operators")
    @Operation(summary = "Onboard an equipment operator")
    public ResponseEntity<ApiResponse<Operator>> createOperator(@Valid @RequestBody CreateOperatorRequest request) {
        Operator operator = vendorService.createOperator(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok(operator, "Operator registered successfully"));
    }

    @GetMapping("/operators/{vendorId}")
    @Operation(summary = "List operators employed by vendor")
    public ResponseEntity<ApiResponse<List<Operator>>> getOperators(@PathVariable("vendorId") String vendorId) {
        return ResponseEntity.ok(ApiResponse.ok(vendorService.getOperatorsByVendor(vendorId)));
    }

    @PostMapping("/operators/assign")
    @Operation(summary = "Assign operator to a booking")
    public ResponseEntity<ApiResponse<Operator>> assignOperator(@Valid @RequestBody AssignOperatorRequest request) {
        Operator operator = vendorService.assignOperator(request);
        return ResponseEntity.ok(ApiResponse.ok(operator, "Operator assigned to booking successfully"));
    }

    @PostMapping("/fleet")
    @Operation(summary = "Onboard machinery fleet asset")
    public ResponseEntity<ApiResponse<FleetAsset>> createFleetAsset(@Valid @RequestBody CreateFleetAssetRequest request) {
        FleetAsset asset = vendorService.createFleetAsset(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok(asset, "Fleet asset added successfully"));
    }

    @GetMapping("/fleet/{vendorId}")
    @Operation(summary = "List all fleet assets owned by vendor")
    public ResponseEntity<ApiResponse<List<FleetAsset>>> getFleet(@PathVariable("vendorId") String vendorId) {
        return ResponseEntity.ok(ApiResponse.ok(vendorService.getFleetByVendor(vendorId)));
    }

    @PostMapping("/maintenance")
    @Operation(summary = "Log maintenance for machinery asset")
    public ResponseEntity<ApiResponse<MaintenanceLog>> addMaintenanceLog(@Valid @RequestBody AddMaintenanceLogRequest request) {
        MaintenanceLog logEntry = vendorService.addMaintenanceLog(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok(logEntry, "Maintenance log saved successfully"));
    }

    @GetMapping("/maintenance/{fleetAssetId}")
    @Operation(summary = "Get maintenance history for machinery asset")
    public ResponseEntity<ApiResponse<List<MaintenanceLog>>> getMaintenanceLogs(@PathVariable("fleetAssetId") String fleetAssetId) {
        return ResponseEntity.ok(ApiResponse.ok(vendorService.getMaintenanceLogs(fleetAssetId)));
    }
}
