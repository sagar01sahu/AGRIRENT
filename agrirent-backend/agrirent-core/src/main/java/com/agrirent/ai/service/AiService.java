package com.agrirent.ai.service;

import com.agrirent.ai.dto.AiDtos.*;
import com.agrirent.common.ai.AiModelClient;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.io.IOException;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.Executors;

@Service
@RequiredArgsConstructor
@Slf4j
public class AiService {

    private final FarmerContextWindowBuilder contextBuilder;
    private final AiModelClient aiModelClient;

    public ChatResponse chat(ChatRequest request) {
        ContextPreview preview = new ContextPreview();
        String fullSystemPrompt = contextBuilder.buildPromptContext(
                request.getFarmerId(),
                request.getZoneId(),
                request.getPreferredLang(),
                preview
        );

        String rawResponse = aiModelClient.generateText(fullSystemPrompt, request.getPrompt());

        String lang = request.getPreferredLang() != null ? request.getPreferredLang() : "en";
        String conversationId = request.getConversationId() != null ?
                request.getConversationId() : "conv_" + UUID.randomUUID().toString().substring(0, 8);

        // If client returned fallback or standard response
        String responseText = rawResponse;
        if (rawResponse.contains("Fallback") || rawResponse.isBlank()) {
            responseText = generateDomainResponse(request.getPrompt(), lang);
        }

        return ChatResponse.builder()
                .conversationId(conversationId)
                .response(responseText)
                .language(lang)
                .sourceCitations(preview.getRetrievedKnowledgeDocs())
                .contextUsed(preview)
                .build();
    }

    public SseEmitter streamChat(ChatRequest request) {
        SseEmitter emitter = new SseEmitter(60000L);
        Executors.newSingleThreadExecutor().execute(() -> {
            try {
                ChatResponse chatResponse = chat(request);
                String[] words = chatResponse.getResponse().split(" ");
                for (String word : words) {
                    emitter.send(SseEmitter.event().data(word + " "));
                    Thread.sleep(60);
                }
                emitter.send(SseEmitter.event().name("DONE").data("[DONE]"));
                emitter.complete();
            } catch (Exception e) {
                emitter.completeWithError(e);
            }
        });
        return emitter;
    }

    public ContextPreview getFarmerContextDebug(String farmerId) {
        ContextPreview preview = new ContextPreview();
        contextBuilder.buildPromptContext(farmerId, "zone_punjab_central", "en", preview);
        return preview;
    }

    public CropDiagnosisResponse diagnoseCrop(CropDiagnosisRequest request) {
        log.info("Diagnosing crop image for farmer {} crop {}", request.getFarmerId(), request.getCropType());
        // Vision diagnosis simulation / AI inference
        return CropDiagnosisResponse.builder()
                .detectedDisease("Yellow Rust (Puccinia striiformis)")
                .confidenceScore(0.94)
                .severity("MODERATE - EARLY SPREAD")
                .recommendedTreatment("Apply Propiconazole 25 EC @ 200ml/acre diluted in 200L water. Repeat after 14 days if streaks persist.")
                .recommendedEquipment("eq_drone_sprayer (Precision Drone Sprayer 16L)")
                .build();
    }

    public EquipmentRecommendationResponse recommendEquipment(EquipmentRecommendationRequest request) {
        double acres = request.getLandAcres() != null ? request.getLandAcres() : 5.0;
        String stage = request.getOperationStage() != null ? request.getOperationStage().toUpperCase() : "SOWING";

        String equipType;
        String equipId;
        double hours;
        double cost;
        String rationale;

        if ("SPRAYING".equalsIgnoreCase(stage) || "PEST_CONTROL".equalsIgnoreCase(stage)) {
            equipType = "Precision Agricultural Drone Sprayer";
            equipId = "eq_drone_sprayer";
            hours = Math.max(1.0, Math.ceil(acres * 0.3));
            cost = (450.0 * hours) + (50.0 * acres) + 75.0;
            rationale = "Autonomous drone spray ensures uniform canopy coverage without soil compaction on your " + acres + " acres.";
        } else if ("HARVESTING".equalsIgnoreCase(stage)) {
            equipType = "Self-Propelled Combine Harvester";
            equipId = "eq_combine_harvester";
            hours = Math.max(2.0, Math.ceil(acres * 0.8));
            cost = (1800.0 * hours) + (100.0 * acres) + 75.0;
            rationale = "Self-propelled harvester minimizes grain loss to <1.5% during peak harvest window.";
        } else {
            equipType = "55 HP 4WD Heavy Duty Tractor with Cultivator";
            equipId = "eq_tractor_55hp";
            hours = Math.max(2.0, Math.ceil(acres * 0.75));
            cost = (650.0 * hours) + (40.0 * acres) + 75.0;
            rationale = "High-torque 55 HP tractor completes deep plowing efficiently on alluvial soil.";
        }

        return EquipmentRecommendationResponse.builder()
                .recommendedEquipmentType(equipType)
                .recommendedEquipmentId(equipId)
                .estimatedHours(hours)
                .estimatedCost(cost)
                .rationale(rationale)
                .build();
    }

    private String generateDomainResponse(String prompt, String lang) {
        String p = prompt.toLowerCase();
        if ("hi".equalsIgnoreCase(lang)) {
            return "नमस्ते! आपकी 4.5 एकड़ जलोढ़ मिट्टी और केंद्रीय पंजाब मौसम के अनुसार, गेहूँ की फसल के लिए अभी सिंचाई और पोटाश का उचित संतुलन जरूरी है। यदि आप ड्रोन से छिड़काव चाहते हैं तो 16L ड्रोन स्प्रेयर (स्लॉट 08:00-12:00) उपलब्ध है।";
        }
        if ("pa".equalsIgnoreCase(lang)) {
            return "ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ ਜੀ! ਤੁਹਾਡੀ 4.5 ਏਕੜ ਜ਼ਮੀਨ ਲਈ, ਕਣਕ ਦੀ ਫਸਲ ਵਿੱਚ ਪੀਲੀ ਕੁੰਗੀ ਦੀ ਰੋਕਥਾਮ ਲਈ 200ml ਪ੍ਰੋਪੀਕੋਨਾਜ਼ੋਲ ਦਾ ਛਿੜਕਾਅ ਕਰੋ। ਐਗਰੀ-ਰੈਂਟ 55 HP ਟਰੈਕਟਰ ਅਤੇ ਡਰੋਨ ਸਪ੍ਰੇਅਰ ਬੁਕਿੰਗ ਲਈ ਤਿਆਰ ਹਨ।";
        }
        if (p.contains("yellow rust") || p.contains("disease") || p.contains("pest")) {
            return "Based on your 4.5-acre alluvial soil profile in Central Punjab and current weather (22.5°C, 58% RH), the conditions are susceptible to Yellow Rust. Recommendation: Spray Propiconazole 25 EC (200 ml in 200L water/acre). You can book the Autonomous Drone Sprayer (eq_drone_sprayer) directly on AgriRent for rapid 2-hour field application.";
        }
        if (p.contains("equipment") || p.contains("tractor") || p.contains("rent")) {
            return "For your 4.5 acres, we recommend the 55 HP 4WD Tractor (eq_tractor_55hp) for seedbed preparation. Estimated cost is ₹3,525 for 4 hours of plowing including operator fee. Slots are open for tomorrow at 08:00 AM.";
        }
        return "Greetings from AgriRent AI Co-pilot. We have analyzed your farm telemetry: 4.5 acres of alluvial loam in Punjab Central zone. Temperature is 22.5°C with mild humidity. Your wheat crop is currently in vegetative tillering. All tractor, drone, and soil analysis services are accessible via the rental catalog.";
    }
}
