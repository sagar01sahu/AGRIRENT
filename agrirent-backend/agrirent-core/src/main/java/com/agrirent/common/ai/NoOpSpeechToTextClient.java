package com.agrirent.common.ai;

import com.agrirent.common.exception.SpeechToTextNotConnectedException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

@Component
@ConditionalOnProperty(name = "stt.provider", havingValue = "noop", matchIfMissing = true)
public class NoOpSpeechToTextClient implements SpeechToTextClient {

    private static final Logger log = LoggerFactory.getLogger(NoOpSpeechToTextClient.class);

    @Override
    public String transcribe(byte[] audio, String lang) {
        log.warn("SpeechToTextClient.transcribe() called on NoOp implementation. STT not connected.");
        throw new SpeechToTextNotConnectedException("Speech-to-text service is not integrated yet.");
    }
}
