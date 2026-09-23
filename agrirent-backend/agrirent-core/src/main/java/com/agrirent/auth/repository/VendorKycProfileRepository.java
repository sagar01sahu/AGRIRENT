package com.agrirent.auth.repository;

import com.agrirent.auth.entity.VendorKycProfile;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface VendorKycProfileRepository extends JpaRepository<VendorKycProfile, String> {
    Optional<VendorKycProfile> findByUserId(String userId);
}
