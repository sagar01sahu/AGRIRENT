package com.agrirent.advisory.service;

import com.agrirent.advisory.dto.AdvisoryDtos.CreateArticleRequest;
import com.agrirent.advisory.entity.AgronomyArticle;
import com.agrirent.advisory.repository.AgronomyArticleRepository;
import com.agrirent.common.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class AdvisoryService {

    private final AgronomyArticleRepository articleRepository;

    @Transactional
    public AgronomyArticle createArticle(CreateArticleRequest request) {
        AgronomyArticle article = AgronomyArticle.builder()
                .id("art_" + UUID.randomUUID().toString().substring(0, 8))
                .title(request.getTitle())
                .cropTag(request.getCropTag())
                .zoneTag(request.getZoneTag() != null ? request.getZoneTag() : "All")
                .category(request.getCategory())
                .content(request.getContent())
                .authorOrg(request.getAuthorOrg() != null ? request.getAuthorOrg() : "PAU Ludhiana Agronomy Extension")
                .createdAt(Instant.now())
                .build();
        return articleRepository.save(article);
    }

    public List<AgronomyArticle> getAllArticles() {
        return articleRepository.findAll();
    }

    public AgronomyArticle getArticleById(String id) {
        return articleRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Advisory article not found: " + id));
    }

    public List<AgronomyArticle> getArticlesByCrop(String crop) {
        return articleRepository.findByCropTagIgnoreCase(crop);
    }
}
