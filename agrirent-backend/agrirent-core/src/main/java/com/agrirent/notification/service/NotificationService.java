package com.agrirent.notification.service;

import com.agrirent.notification.dto.NotificationDtos.NotificationItem;
import com.agrirent.notification.dto.NotificationDtos.SendNotificationRequest;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CopyOnWriteArrayList;

@Service
@Slf4j
public class NotificationService {

    // Thread-safe in-memory store for notification history
    private final Map<String, List<NotificationItem>> userNotifications = new ConcurrentHashMap<>();

    public NotificationItem sendNotification(SendNotificationRequest request) {
        String id = "notif_" + UUID.randomUUID().toString().substring(0, 8);
        NotificationItem item = NotificationItem.builder()
                .id(id)
                .recipientId(request.getRecipientId())
                .title(request.getTitle())
                .message(request.getMessage())
                .channel(request.getChannel() != null ? request.getChannel() : "IN_APP")
                .status("SENT")
                .timestamp(Instant.now())
                .build();

        userNotifications.computeIfAbsent(request.getRecipientId(), k -> new CopyOnWriteArrayList<>())
                .add(0, item);

        log.info("Notification dispatched [Channel: {}] to {}: {}", item.getChannel(), item.getRecipientId(), item.getTitle());
        return item;
    }

    public List<NotificationItem> getNotificationsByRecipient(String recipientId) {
        return userNotifications.getOrDefault(recipientId, Collections.emptyList());
    }
}
