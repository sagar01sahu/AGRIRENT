package com.agrirent.marketplace.controller;

import com.agrirent.common.dto.ApiResponse;
import com.agrirent.marketplace.dto.MarketplaceDtos.*;
import com.agrirent.marketplace.entity.CompanyDemand;
import com.agrirent.marketplace.entity.CropListing;
import com.agrirent.marketplace.entity.MarketplaceBid;
import com.agrirent.marketplace.service.MarketplaceService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/marketplace")
@RequiredArgsConstructor
@Tag(name = "Marketplace API", description = "Farmer crop listings, company procurement demands, bidding, and Mandi price ticker")
public class MarketplaceController {

    private final MarketplaceService marketplaceService;

    @PostMapping("/listings")
    @Operation(summary = "Farmer creates a crop listing")
    public ResponseEntity<ApiResponse<CropListing>> createListing(@Valid @RequestBody CreateListingRequest request) {
        CropListing listing = marketplaceService.createListing(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok(listing, "Crop listing published successfully"));
    }

    @GetMapping("/listings")
    @Operation(summary = "List all crop listings")
    public ResponseEntity<ApiResponse<List<CropListing>>> getAllListings() {
        return ResponseEntity.ok(ApiResponse.ok(marketplaceService.getAllListings()));
    }

    @GetMapping("/listings/{id}")
    @Operation(summary = "Get crop listing by ID")
    public ResponseEntity<ApiResponse<CropListing>> getListingById(@PathVariable("id") String id) {
        return ResponseEntity.ok(ApiResponse.ok(marketplaceService.getListingById(id)));
    }

    @PostMapping("/demands")
    @Operation(summary = "Company creates a procurement demand")
    public ResponseEntity<ApiResponse<CompanyDemand>> createDemand(@Valid @RequestBody CreateDemandRequest request) {
        CompanyDemand demand = marketplaceService.createDemand(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok(demand, "Company procurement demand published successfully"));
    }

    @GetMapping("/demands")
    @Operation(summary = "List all company procurement demands")
    public ResponseEntity<ApiResponse<List<CompanyDemand>>> getAllDemands() {
        return ResponseEntity.ok(ApiResponse.ok(marketplaceService.getAllDemands()));
    }

    @PostMapping("/bids")
    @Operation(summary = "Buyer/Company places a bid on a crop listing")
    public ResponseEntity<ApiResponse<MarketplaceBid>> placeBid(@Valid @RequestBody PlaceBidRequest request) {
        MarketplaceBid bid = marketplaceService.placeBid(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok(bid, "Bid submitted successfully"));
    }

    @GetMapping("/listings/{id}/bids")
    @Operation(summary = "Get all bids for a crop listing")
    public ResponseEntity<ApiResponse<List<MarketplaceBid>>> getBidsForListing(@PathVariable("id") String id) {
        return ResponseEntity.ok(ApiResponse.ok(marketplaceService.getBidsForListing(id)));
    }

    @PatchMapping("/bids/{id}/status")
    @Operation(summary = "Accept or reject a bid")
    public ResponseEntity<ApiResponse<MarketplaceBid>> updateBidStatus(
            @PathVariable("id") String id,
            @Valid @RequestBody UpdateBidStatusRequest request) {
        MarketplaceBid bid = marketplaceService.updateBidStatus(id, request.getStatus());
        return ResponseEntity.ok(ApiResponse.ok(bid, "Bid status updated to " + request.getStatus()));
    }

    @GetMapping("/mandi-price")
    @Operation(summary = "Get Mandi price ticker (e-NAM simulated ticker)")
    public ResponseEntity<ApiResponse<List<MandiPriceTickerDto>>> getMandiPrices() {
        return ResponseEntity.ok(ApiResponse.ok(marketplaceService.getMandiPrices()));
    }
}
