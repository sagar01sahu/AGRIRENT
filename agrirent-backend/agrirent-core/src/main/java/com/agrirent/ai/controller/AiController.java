package com.agrirent.ai.controller;

import com.agrirent.ai.dto.AiDtos.*;
import com.agrirent.ai.service.AiService;
import com.agrirent.common.dto.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

@RestController
@RequestMapping("/ai")
@RequiredArgsConstructor
@Tag(name = "AI Agronomy & Co-pilot API", description = "Context-aware LLM farmer advisory, RAG streaming, computer vision crop diagnosis, and equipment recommendations")
public class AiController {

    private final AiService aiService;

    @PostMapping("/chat")
    @Operation(summary = "Query AI Co-pilot (incorporates Farmer Profile, Zone Weather, and RAG articles)")
    public ResponseEntity<ApiResponse<ChatResponse>> chat(@Valid @RequestBody ChatRequest request) {
        ChatResponse response = aiService.chat(request);
        return ResponseEntity.ok(ApiResponse.ok(response));
    }

    @GetMapping(value = "/chat/stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    @Operation(summary = "Stream AI Co-pilot response via Server-Sent Events (SSE)")
    public SseEmitter streamChat(
            @RequestParam("prompt") String prompt,
            @RequestParam(value = "farmerId", required = false) String farmerId,
            @RequestParam(value = "zoneId", required = false) String zoneId,
            @RequestParam(value = "lang", required = false, defaultValue = "en") String lang) {
        ChatRequest request = ChatRequest.builder()
                .prompt(prompt)
                .farmerId(farmerId)
                .zoneId(zoneId)
                .preferredLang(lang)
                .build();
        return aiService.streamChat(request);
    }

    @GetMapping("/farmer-context/{farmerId}")
    @Operation(summary = "Inspect assembled farmer context window (for verification/debugging)")
    public ResponseEntity<ApiResponse<ContextPreview>> getFarmerContextDebug(@PathVariable("farmerId") String farmerId) {
        return ResponseEntity.ok(ApiResponse.ok(aiService.getFarmerContextDebug(farmerId)));
    }

    @PostMapping("/diagnose-crop")
    @Operation(summary = "Computer vision crop pest/disease diagnosis from leaf image")
    public ResponseEntity<ApiResponse<CropDiagnosisResponse>> diagnoseCrop(@Valid @RequestBody CropDiagnosisRequest request) {
        CropDiagnosisResponse response = aiService.diagnoseCrop(request);
        return ResponseEntity.ok(ApiResponse.ok(response));
    }

    @PostMapping("/equipment-recommendation")
    @Operation(summary = "AI equipment and sizing recommendation based on acreage and crop cycle")
    public ResponseEntity<ApiResponse<EquipmentRecommendationResponse>> recommendEquipment(
            @Valid @RequestBody EquipmentRecommendationRequest request) {
        EquipmentRecommendationResponse response = aiService.recommendEquipment(request);
        return ResponseEntity.ok(ApiResponse.ok(response));
    }
}
