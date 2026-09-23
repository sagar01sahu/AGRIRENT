package com.agrirent.zone.service;

import com.agrirent.common.exception.ResourceNotFoundException;
import com.agrirent.zone.entity.Zone;
import com.agrirent.zone.repository.ZoneRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ZoneService {

    private final ZoneRepository zoneRepository;

    public Zone resolveZone(String pincode, Double lat, Double lng) {
        if (pincode != null && !pincode.isBlank()) {
            return zoneRepository.findByPincode(pincode)
                    .orElse(zoneRepository.findAll().stream().findFirst()
                            .orElseThrow(() -> new ResourceNotFoundException("No agricultural zones configured")));
        }
        // Fallback: return closest zone or primary zone
        return zoneRepository.findAll().stream().findFirst()
                .orElseThrow(() -> new ResourceNotFoundException("No zones available"));
    }

    public List<Zone> getAllZones() {
        return zoneRepository.findAll();
    }

    public Zone getZoneById(String id) {
        return zoneRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Zone not found: " + id));
    }

    @Transactional
    public Zone createZone(Zone zone) {
        if (zone.getId() == null || zone.getId().isBlank()) {
            zone.setId("zone_" + UUID.randomUUID().toString().substring(0, 8));
        }
        return zoneRepository.save(zone);
    }
}
