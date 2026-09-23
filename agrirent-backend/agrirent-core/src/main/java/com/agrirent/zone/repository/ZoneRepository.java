package com.agrirent.zone.repository;

import com.agrirent.zone.entity.Zone;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ZoneRepository extends JpaRepository<Zone, String> {

    @Query("SELECT z FROM Zone z WHERE z.pincodeList LIKE %:pincode%")
    Optional<Zone> findByPincode(@Param("pincode") String pincode);
}
