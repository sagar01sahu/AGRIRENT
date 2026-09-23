package com.agrirent.marketplace.repository;

import com.agrirent.marketplace.entity.CompanyDemand;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CompanyDemandRepository extends JpaRepository<CompanyDemand, String> {
    List<CompanyDemand> findByStatus(String status);
}
