package com.agrirent.catalog.controller;

import com.agrirent.catalog.dto.PriceEstimateDto;
import com.agrirent.catalog.entity.Equipment;
import com.agrirent.catalog.entity.ServicePackage;
import com.agrirent.catalog.service.CatalogService;
import com.agrirent.common.dto.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/catalog")
@RequiredArgsConstructor
@Tag(name = "Catalog & Pricing API", description = "Equipment catalog, service packages, and pricing formula calculations")
public class CatalogController {

    private final CatalogService catalogService;

    @GetMapping("/equipment")
    @Operation(summary = "Get equipment catalog by type or zone")
    public ResponseEntity<ApiResponse<List<Equipment>>> getEquipment(
            @RequestParam(name = "type", required = false) String type,
            @RequestParam(name = "zoneId", required = false) String zoneId) {
        return ResponseEntity.ok(ApiResponse.ok(catalogService.getEquipmentList(type, zoneId)));
    }

    @GetMapping("/equipment/{id}")
    @Operation(summary = "Get equipment details by ID")
    public ResponseEntity<ApiResponse<Equipment>> getEquipmentById(@PathVariable("id") String id) {
        return ResponseEntity.ok(ApiResponse.ok(catalogService.getEquipmentById(id)));
    }

    @PostMapping("/equipment")
    @Operation(summary = "Register new equipment in catalog (Vendor/Admin)")
    public ResponseEntity<ApiResponse<Equipment>> createEquipment(@RequestBody Equipment equipment) {
        return ResponseEntity.ok(ApiResponse.ok(catalogService.saveEquipment(equipment), "Equipment created"));
    }

    @GetMapping("/packages")
    @Operation(summary = "List standard service packages")
    public ResponseEntity<ApiResponse<List<ServicePackage>>> getPackages() {
        return ResponseEntity.ok(ApiResponse.ok(catalogService.getAllPackages()));
    }

    @PostMapping("/price/estimate")
    @Operation(summary = "Calculate estimated rental cost using pricing formula")
    public ResponseEntity<ApiResponse<PriceEstimateDto.Response>> calculateEstimate(
            @Valid @RequestBody PriceEstimateDto.Request request) {
        return ResponseEntity.ok(ApiResponse.ok(catalogService.calculatePriceEstimate(request)));
    }
}
