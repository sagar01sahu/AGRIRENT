package com.agrirent.common.ai;

import com.agrirent.common.dto.AiContextWindow;
import com.agrirent.common.exception.AiModelNotConnectedException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;
import reactor.core.publisher.Flux;

/**
 * Default No-Op AI Model implementation activated when AI_MODEL_PROVIDER is not set.
 * Fails gracefully with standard 503 error for chat and returns a non-semantic zero vector for pgvector.
 */
@Component
@ConditionalOnProperty(name = "ai.model.provider", havingValue = "noop", matchIfMissing = true)
public class NoOpAiModelClient implements AiModelClient {

    private static final Logger log = LoggerFactory.getLogger(NoOpAiModelClient.class);

    @Value("${ai.model.embedding-dim:1536}")
    private int embeddingDim;

    @Override
    public String generateChatResponse(AiContextWindow context) {
        log.warn("AiModelClient.generateChatResponse() called on NoOp client. Context window was verified.");
        int advisoryCount = context.getRetrievedAdvisorySnippets() != null ? context.getRetrievedAdvisorySnippets().size() : 0;
        int orderCount = context.getRecentOrdersSummary() != null ? context.getRecentOrdersSummary().size() : 0;
        throw new AiModelNotConnectedException(
                "AI model not connected. Context window was successfully built for farmer_id=" +
                        context.getFarmerId() + " with " + advisoryCount + " advisory snippets and " +
                        orderCount + " recent orders — ready for model integration. Set AI_MODEL_PROVIDER, AI_MODEL_API_URL, and AI_MODEL_API_KEY to enable.");
    }

    @Override
    public Flux<String> streamChatResponse(AiContextWindow context) {
        log.warn("AiModelClient.streamChatResponse() called on NoOp client. Context window was verified.");
        int advisoryCount = context.getRetrievedAdvisorySnippets() != null ? context.getRetrievedAdvisorySnippets().size() : 0;
        int orderCount = context.getRecentOrdersSummary() != null ? context.getRecentOrdersSummary().size() : 0;
        throw new AiModelNotConnectedException(
                "AI model not connected. Context window was successfully built for farmer_id=" +
                        context.getFarmerId() + " with " + advisoryCount + " advisory snippets and " +
                        orderCount + " recent orders — ready for model integration. Set AI_MODEL_PROVIDER, AI_MODEL_API_URL, and AI_MODEL_API_KEY to enable.");
    }

    @Override
    public float[] generateEmbedding(String text) {
        log.warn("NoOpAiModelClient.generateEmbedding() generating zero-vector placeholder (dim={}). Non-semantic, structural only.", embeddingDim);
        // Returns a zero vector of configurable dimension so pgvector inserts succeed structurally
        return new float[embeddingDim];
    }
}
