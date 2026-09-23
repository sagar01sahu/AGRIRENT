package com.agrirent.advisory.controller;

import com.agrirent.advisory.dto.AdvisoryDtos.CreateArticleRequest;
import com.agrirent.advisory.entity.AgronomyArticle;
import com.agrirent.advisory.service.AdvisoryService;
import com.agrirent.common.dto.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/advisory")
@RequiredArgsConstructor
@Tag(name = "Agronomy Advisory API", description = "Agricultural advisories, crop calendars, and agronomy research articles")
public class AdvisoryController {

    private final AdvisoryService advisoryService;

    @PostMapping("/articles")
    @Operation(summary = "Publish agronomy guidance article (Admin/Agronomist)")
    public ResponseEntity<ApiResponse<AgronomyArticle>> createArticle(@Valid @RequestBody CreateArticleRequest request) {
        AgronomyArticle article = advisoryService.createArticle(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok(article, "Advisory article published successfully"));
    }

    @GetMapping("/articles")
    @Operation(summary = "List all agronomy articles")
    public ResponseEntity<ApiResponse<List<AgronomyArticle>>> getAllArticles() {
        return ResponseEntity.ok(ApiResponse.ok(advisoryService.getAllArticles()));
    }

    @GetMapping("/articles/{id}")
    @Operation(summary = "Get article by ID")
    public ResponseEntity<ApiResponse<AgronomyArticle>> getArticleById(@PathVariable("id") String id) {
        return ResponseEntity.ok(ApiResponse.ok(advisoryService.getArticleById(id)));
    }

    @GetMapping("/recommendations")
    @Operation(summary = "Get crop advisories filtered by crop")
    public ResponseEntity<ApiResponse<List<AgronomyArticle>>> getRecommendations(
            @RequestParam(value = "crop", required = false, defaultValue = "Wheat") String crop) {
        return ResponseEntity.ok(ApiResponse.ok(advisoryService.getArticlesByCrop(crop)));
    }
}
