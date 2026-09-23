package com.agrirent.marketplace.repository;

import com.agrirent.marketplace.entity.CompanyDemand;
import com.agrirent.marketplace.entity.CropListing;
import com.agrirent.marketplace.entity.MarketplaceBid;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CropListingRepository extends JpaRepository<CropListing, String> {
    List<CropListing> findByStatus(String status);
    List<CropListing> findByFarmerId(String farmerId);
}
