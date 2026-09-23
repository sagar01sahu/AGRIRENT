package com.agrirent.ai.config;

import com.agrirent.ai.entity.VectorDocument;
import com.agrirent.ai.repository.VectorDocumentRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.Instant;
import java.util.List;

@Configuration
@RequiredArgsConstructor
@Slf4j
public class DataInitializer {

    @Bean
    public CommandLineRunner initAiData(VectorDocumentRepository repo) {
        return args -> {
            if (repo.count() == 0) {
                log.info("Seeding initial AI knowledge vector documents...");
                VectorDocument doc1 = VectorDocument.builder()
                        .id("vec_001")
                        .docType("AGRONOMY_ARTICLE")
                        .title("Punjab Wheat Rust Advisory")
                        .content("Yellow rust Puccinia striiformis on wheat produces yellow stripes. Treatment: Propiconazole 25 EC 200ml/acre in 200L water. Autonomous drone spraying covers 10 acres in 45 minutes.")
                        .cropTag("Wheat")
                        .zoneId("zone_punjab_central")
                        .embeddingPreview("[0.012, 0.441, -0.098, 0.225, 0.812]")
                        .createdAt(Instant.now())
                        .build();

                VectorDocument doc2 = VectorDocument.builder()
                        .id("vec_002")
                        .docType("EQUIPMENT_MANUAL")
                        .title("Autonomous 16L Drone Operation Protocol")
                        .content("Hexacopter 16L payload, swath width 4.5 meters, optimal flying height 2.0 meters above canopy. Flow rate 1.8 L/min. Requires certified DGCA remote pilot license.")
                        .cropTag("General")
                        .zoneId("zone_punjab_central")
                        .embeddingPreview("[0.045, 0.123, -0.321, 0.551, 0.231]")
                        .createdAt(Instant.now())
                        .build();

                VectorDocument doc3 = VectorDocument.builder()
                        .id("vec_003")
                        .docType("SOIL_GUIDE")
                        .title("Alkaline Alluvial Soil Care")
                        .content("For soils with pH between 7.2 and 7.8, broadcast gypsum at 2.5 t/ha if sodicity is detected. Apply chelated zinc EDTA to prevent leaf chlorosis in cereal crops.")
                        .cropTag("Alluvial")
                        .zoneId("zone_punjab_central")
                        .embeddingPreview("[0.112, -0.045, 0.654, 0.109, 0.087]")
                        .createdAt(Instant.now())
                        .build();

                repo.saveAll(List.of(doc1, doc2, doc3));
                log.info("AI knowledge documents seeded successfully.");
            }
        };
    }
}
