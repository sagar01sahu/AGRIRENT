package com.agrirent.vendor.repository;

import com.agrirent.vendor.entity.FleetAsset;
import com.agrirent.vendor.entity.MaintenanceLog;
import com.agrirent.vendor.entity.Operator;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface OperatorRepository extends JpaRepository<Operator, String> {
    List<Operator> findByVendorId(String vendorId);
    List<Operator> findByVendorIdAndStatus(String vendorId, String status);
}
