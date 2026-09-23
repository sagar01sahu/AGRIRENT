package com.agrirent.common.ai;

import com.agrirent.common.dto.AiContextWindow;
import reactor.core.publisher.Flux;

/**
 * Abstraction layer for plug-and-play AI model integration.
 * In the future, a Hugging Face or Spring AI implementation will implement this interface.
 */
public interface AiModelClient {

    /**
     * Generate non-streaming chat response based on rich assembled farmer context window.
     */
    String generateChatResponse(AiContextWindow context);

    /**
     * Generate streaming chat response (SSE) based on rich assembled farmer context window.
     */
    Flux<String> streamChatResponse(AiContextWindow context);

    /**
     * Generate text embedding vector.
     */
    float[] generateEmbedding(String text);

    /**
     * Generate raw text response given a system prompt and user query.
     */
    default String generateText(String systemPrompt, String userPrompt) {
        return "Fallback: domain default response generated.";
    }
}
