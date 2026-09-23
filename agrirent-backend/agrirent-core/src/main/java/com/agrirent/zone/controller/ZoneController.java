package com.agrirent.zone.controller;

import com.agrirent.common.dto.ApiResponse;
import com.agrirent.zone.entity.Zone;
import com.agrirent.zone.service.ZoneService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/zone")
@RequiredArgsConstructor
@Tag(name = "Agricultural Zone API", description = "Zone resolution by pincode/GPS and zone administration")
public class ZoneController {

    private final ZoneService zoneService;

    @GetMapping("/resolve")
    @Operation(summary = "Resolve agricultural zone by pincode or coordinates")
    public ResponseEntity<ApiResponse<Zone>> resolveZone(
            @RequestParam(value = "pincode", required = false) String pincode,
            @RequestParam(value = "lat", required = false) Double lat,
            @RequestParam(value = "lng", required = false) Double lng) {
        return ResponseEntity.ok(ApiResponse.ok(zoneService.resolveZone(pincode, lat, lng)));
    }

    @GetMapping
    @Operation(summary = "List all agricultural operational zones")
    public ResponseEntity<ApiResponse<List<Zone>>> getAllZones() {
        return ResponseEntity.ok(ApiResponse.ok(zoneService.getAllZones()));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get zone details by ID")
    public ResponseEntity<ApiResponse<Zone>> getZoneById(@PathVariable("id") String id) {
        return ResponseEntity.ok(ApiResponse.ok(zoneService.getZoneById(id)));
    }

    @PostMapping
    @Operation(summary = "Create a new zone (Admin)")
    public ResponseEntity<ApiResponse<Zone>> createZone(@RequestBody Zone zone) {
        return ResponseEntity.ok(ApiResponse.ok(zoneService.createZone(zone), "Zone created"));
    }
}
