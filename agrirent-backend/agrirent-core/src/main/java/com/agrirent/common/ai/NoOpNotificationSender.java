package com.agrirent.common.ai;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

@Component
@ConditionalOnProperty(name = "notification.provider", havingValue = "noop", matchIfMissing = true)
public class NoOpNotificationSender implements NotificationSender {

    private static final Logger log = LoggerFactory.getLogger(NoOpNotificationSender.class);

    @Override
    public void sendSms(String phone, String message) {
        log.info("[NOOP NOTIFICATION] Sending SMS to {}: {}", phone, message);
    }

    @Override
    public void sendPush(String userId, String title, String body) {
        log.info("[NOOP NOTIFICATION] Sending Push to {}: [{}] {}", userId, title, body);
    }
}
