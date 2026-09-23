package com.agrirent.vendor.repository;

import com.agrirent.vendor.entity.FleetAsset;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface FleetAssetRepository extends JpaRepository<FleetAsset, String> {
    List<FleetAsset> findByVendorId(String vendorId);
}
