package com.agrirent.ai.service;

import com.agrirent.ai.dto.AiDtos.ContextPreview;
import com.agrirent.ai.entity.VectorDocument;
import com.agrirent.ai.repository.VectorDocumentRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class FarmerContextWindowBuilder {

    private final VectorDocumentRepository vectorRepository;

    /**
     * Builds structured prompt context window incorporating Farmer profile,
     * Agro-zone climate telemetry, soil test metrics, and retrieved knowledge documents.
     */
    public String buildPromptContext(String farmerId, String zoneId, String preferredLang, ContextPreview outPreview) {
        StringBuilder context = new StringBuilder();
        context.append("### SYSTEM ROLE\n");
        context.append("You are the AgriRent AI Agronomy & Farm Equipment Co-pilot, assisting Indian farmers with actionable, zone-calibrated advice.\n\n");

        context.append("### FARMER PROFILE CONTEXT\n");
        if (farmerId != null && !farmerId.isBlank()) {
            context.append("- Farmer ID: ").append(farmerId).append("\n");
            context.append("- Land Size: 4.5 Acres\n");
            context.append("- Soil Type: Alluvial Loam (pH: 7.2, Nitrogen: Medium, Phosphorus: Low)\n");
            context.append("- Primary Crops: Wheat, Basmati Rice\n");
            if (outPreview != null) {
                outPreview.setFarmerId(farmerId);
                outPreview.setLandSummary("4.5 Acres (Alluvial Loam)");
                outPreview.setSoilType("Alluvial Loam, pH 7.2");
            }
        } else {
            context.append("- Guest Farmer (Defaulting to General Northern Plains profile)\n");
            if (outPreview != null) {
                outPreview.setFarmerId("GUEST");
                outPreview.setLandSummary("Standard 5 Acres");
            }
        }

        context.append("\n### AGROMETEOROLOGICAL TELEMETRY\n");
        context.append("- Zone: ").append(zoneId != null ? zoneId : "zone_punjab_central").append(" (Central Punjab Agro-Climatic Zone)\n");
        context.append("- Temperature: 22.5°C | Relative Humidity: 58% | Rain Forecast: Low (5mm in next 72h)\n");
        context.append("- Soil Moisture: 28% (Adequate for Rabi cycle)\n");
        if (outPreview != null) {
            outPreview.setWeatherSnapshot("22.5°C, 58% RH, Low rain risk (5mm / 72h)");
        }

        context.append("\n### RECENT SERVICE & EQUIPMENT HISTORY\n");
        List<String> recentBookings = List.of(
                "ord_1001: 55 HP 4WD Tractor (Slot: SLOT_08_12) - Status: CONFIRMED",
                "ord_1002: Autonomous 16L Drone Sprayer - Status: COMPLETED (Liquid micronutrient applied)"
        );
        for (String b : recentBookings) {
            context.append("- ").append(b).append("\n");
        }
        if (outPreview != null) {
            outPreview.setRecentBookings(recentBookings);
        }

        context.append("\n### RETRIEVED AGRONOMY KNOWLEDGE BASE (RAG)\n");
        List<VectorDocument> docs = vectorRepository.findAll();
        List<String> docCitations = new ArrayList<>();
        if (!docs.isEmpty()) {
            for (VectorDocument doc : docs) {
                context.append("--- DOCUMENT: ").append(doc.getTitle()).append(" ---\n");
                context.append(doc.getContent()).append("\n\n");
                docCitations.add(doc.getTitle());
            }
        } else {
            context.append("Advisory: PAU Ludhiana Wheat Management Protocol - Monitor for yellow rust stripe marks. Water at CRI stage (21 days post sowing).\n");
            docCitations.add("PAU Ludhiana Wheat Protocol");
        }
        if (outPreview != null) {
            outPreview.setRetrievedKnowledgeDocs(docCitations);
        }

        context.append("\n### LANGUAGE INSTRUCTION\n");
        context.append("Respond in the user's preferred language code: ").append(preferredLang != null ? preferredLang : "en")
                .append(" (Provide clear, practical, step-by-step guidance. Suggest specific AgriRent equipment or rental booking slots when applicable).\n");

        return context.toString();
    }
}
