package com.agrirent.common.ai;

/**
 * Abstraction layer for Speech-to-Text audio transcription.
 */
public interface SpeechToTextClient {
    String transcribe(byte[] audio, String lang);
}
