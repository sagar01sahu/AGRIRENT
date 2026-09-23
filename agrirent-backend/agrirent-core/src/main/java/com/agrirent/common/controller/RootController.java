package com.agrirent.common.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@Tag(name = "Platform Root", description = "Root discovery and health endpoints")
public class RootController {

    @GetMapping(value = {"", "/"})
    @Operation(summary = "Platform Overview & API Discovery", description = "Returns service status, version, and quick links")
    public ResponseEntity<Map<String, Object>> getPlatformOverview() {
        Map<String, Object> info = new LinkedHashMap<>();
        info.put("service", "AGRIRENT Unified Core Monolith");
        info.put("status", "UP");
        info.put("version", "1.0.0");
        info.put("timestamp", Instant.now().toString());

        Map<String, String> links = new LinkedHashMap<>();
        links.put("swagger_ui", "/api/v1/swagger-ui.html");
        links.put("api_docs", "/api/v1/api-docs");
        links.put("health_check", "/api/v1/actuator/health");
        info.put("links", links);

        info.put("modules", List.of(
                "/api/v1/auth - Authentication & Farmer/Vendor Onboarding",
                "/api/v1/ai - AI Agronomy Co-pilot, Disease Diagnosis, Recommendations",
                "/api/v1/catalog - Machinery & Equipment Catalog",
                "/api/v1/orders - Booking Engine & Scheduling",
                "/api/v1/marketplace - Crop Produce & Mandi Bids",
                "/api/v1/payments - Escrow & Wallets",
                "/api/v1/vendor - Fleet Tracking & Machinery Assets",
                "/api/v1/advisory - Agronomy Articles & Crop Guides",
                "/api/v1/zones - Agricultural Zones & Weather Telemetry"
        ));

        return ResponseEntity.ok(info);
    }
}
