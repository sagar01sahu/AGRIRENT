package com.agrirent.common.ai;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

@Component
@ConditionalOnProperty(name = "translation.provider", havingValue = "noop", matchIfMissing = true)
public class NoOpTranslationService implements TranslationService {

    private static final Logger log = LoggerFactory.getLogger(NoOpTranslationService.class);

    @Override
    public String translate(String text, String fromLang, String toLang) {
        log.warn("Translation service not connected — returning original text. (from={} to={})", fromLang, toLang);
        return text; // Safe passthrough
    }
}
