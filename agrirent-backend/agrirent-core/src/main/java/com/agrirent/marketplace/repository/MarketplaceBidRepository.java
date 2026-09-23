package com.agrirent.marketplace.repository;

import com.agrirent.marketplace.entity.MarketplaceBid;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MarketplaceBidRepository extends JpaRepository<MarketplaceBid, String> {
    List<MarketplaceBid> findByListingId(String listingId);
    List<MarketplaceBid> findByBidderId(String bidderId);
}
