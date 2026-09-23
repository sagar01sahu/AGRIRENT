package com.agrirent.advisory.repository;

import com.agrirent.advisory.entity.AgronomyArticle;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AgronomyArticleRepository extends JpaRepository<AgronomyArticle, String> {
    List<AgronomyArticle> findByCropTagIgnoreCase(String cropTag);
    List<AgronomyArticle> findByCategory(String category);
}
