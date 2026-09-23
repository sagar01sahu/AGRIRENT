package com.agrirent.ai.repository;

import com.agrirent.ai.entity.VectorDocument;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface VectorDocumentRepository extends JpaRepository<VectorDocument, String> {
    List<VectorDocument> findByCropTagIgnoreCase(String cropTag);
}
