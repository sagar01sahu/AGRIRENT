package com.agrirent.marketplace.service;

import com.agrirent.common.exception.ResourceNotFoundException;
import com.agrirent.marketplace.dto.MarketplaceDtos.*;
import com.agrirent.marketplace.entity.CompanyDemand;
import com.agrirent.marketplace.entity.CropListing;
import com.agrirent.marketplace.entity.MarketplaceBid;
import com.agrirent.marketplace.repository.CompanyDemandRepository;
import com.agrirent.marketplace.repository.CropListingRepository;
import com.agrirent.marketplace.repository.MarketplaceBidRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.Arrays;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class MarketplaceService {

    private final CropListingRepository listingRepository;
    private final CompanyDemandRepository demandRepository;
    private final MarketplaceBidRepository bidRepository;

    @Transactional
    public CropListing createListing(CreateListingRequest request) {
        CropListing listing = CropListing.builder()
                .id("list_" + UUID.randomUUID().toString().substring(0, 8))
                .farmerId(request.getFarmerId())
                .cropName(request.getCropName())
                .quantityQuintals(request.getQuantityQuintals())
                .expectedPricePerQuintal(request.getExpectedPricePerQuintal())
                .harvestDate(request.getHarvestDate())
                .zoneId(request.getZoneId())
                .status("OPEN")
                .description(request.getDescription())
                .createdAt(Instant.now())
                .build();
        return listingRepository.save(listing);
    }

    public List<CropListing> getAllListings() {
        return listingRepository.findAll();
    }

    public CropListing getListingById(String id) {
        return listingRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Crop listing not found: " + id));
    }

    @Transactional
    public CompanyDemand createDemand(CreateDemandRequest request) {
        CompanyDemand demand = CompanyDemand.builder()
                .id("dem_" + UUID.randomUUID().toString().substring(0, 8))
                .companyName(request.getCompanyName())
                .cropName(request.getCropName())
                .targetQuantityQuintals(request.getTargetQuantityQuintals())
                .offeredPricePerQuintal(request.getOfferedPricePerQuintal())
                .deliveryLocation(request.getDeliveryLocation())
                .zoneId(request.getZoneId())
                .status("ACTIVE")
                .createdAt(Instant.now())
                .build();
        return demandRepository.save(demand);
    }

    public List<CompanyDemand> getAllDemands() {
        return demandRepository.findAll();
    }

    @Transactional
    public MarketplaceBid placeBid(PlaceBidRequest request) {
        // Validate listing exists
        getListingById(request.getListingId());

        MarketplaceBid bid = MarketplaceBid.builder()
                .id("bid_" + UUID.randomUUID().toString().substring(0, 8))
                .listingId(request.getListingId())
                .bidderId(request.getBidderId())
                .bidderName(request.getBidderName() != null ? request.getBidderName() : "Procurement Partner")
                .offeredPricePerQuintal(request.getOfferedPricePerQuintal())
                .quantityQuintals(request.getQuantityQuintals())
                .status("PENDING")
                .notes(request.getNotes())
                .createdAt(Instant.now())
                .build();
        return bidRepository.save(bid);
    }

    public List<MarketplaceBid> getBidsForListing(String listingId) {
        return bidRepository.findByListingId(listingId);
    }

    @Transactional
    public MarketplaceBid updateBidStatus(String bidId, String status) {
        MarketplaceBid bid = bidRepository.findById(bidId)
                .orElseThrow(() -> new ResourceNotFoundException("Bid not found: " + bidId));
        bid.setStatus(status.toUpperCase());
        return bidRepository.save(bid);
    }

    /**
     * Mandi Price Ticker - Static sample ticker marked clearly as MOCK_DATA.
     * Ready to swap with real Agmarknet / e-NAM REST integration.
     */
    public List<MandiPriceTickerDto> getMandiPrices() {
        return Arrays.asList(
                MandiPriceTickerDto.builder()
                        .commodity("Wheat (Sharbati)")
                        .market("Khanna Mandi")
                        .state("Punjab")
                        .minPrice(2275.0)
                        .maxPrice(2450.0)
                        .modalPrice(2350.0)
                        .unit("INR / Quintal")
                        .lastUpdated(Instant.now().toString())
                        .dataSource("e-NAM Simulation Feed (MOCK_DATA)")
                        .build(),
                MandiPriceTickerDto.builder()
                        .commodity("Basmati Paddy 1121")
                        .market("Karnal Mandi")
                        .state("Haryana")
                        .minPrice(3600.0)
                        .maxPrice(4100.0)
                        .modalPrice(3850.0)
                        .unit("INR / Quintal")
                        .lastUpdated(Instant.now().toString())
                        .dataSource("e-NAM Simulation Feed (MOCK_DATA)")
                        .build(),
                MandiPriceTickerDto.builder()
                        .commodity("Mustard Seed")
                        .market("Alwar APMC")
                        .state("Rajasthan")
                        .minPrice(5400.0)
                        .maxPrice(5900.0)
                        .modalPrice(5650.0)
                        .unit("INR / Quintal")
                        .lastUpdated(Instant.now().toString())
                        .dataSource("e-NAM Simulation Feed (MOCK_DATA)")
                        .build()
        );
    }
}
