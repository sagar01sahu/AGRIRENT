package com.agrirent.common.ai;

/**
 * Abstraction layer for multi-lingual chat & notification translation.
 */
public interface TranslationService {
    String translate(String text, String fromLang, String toLang);
}
