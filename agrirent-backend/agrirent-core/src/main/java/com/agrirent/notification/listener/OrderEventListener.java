package com.agrirent.notification.listener;

import com.agrirent.common.dto.OrderCompletedEvent;
import com.agrirent.notification.dto.NotificationDtos.SendNotificationRequest;
import com.agrirent.notification.service.NotificationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.event.EventListener;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
public class OrderEventListener {

    private final NotificationService notificationService;

    @EventListener
    @Async
    public void handleOrderCompleted(OrderCompletedEvent event) {
        log.info("Received order.completed event: eventId={} orderId={}", event.getEventId(), event.getPayload().getOrderId());

        // Notify Farmer
        notificationService.sendNotification(SendNotificationRequest.builder()
                .recipientId(event.getPayload().getFarmerId())
                .title("Rental Service Completed")
                .message("Your booking " + event.getPayload().getOrderId() + " for " + event.getPayload().getServiceType() + " is completed. Soil metrics recorded.")
                .channel("IN_APP")
                .build());

        // Notify Vendor
        notificationService.sendNotification(SendNotificationRequest.builder()
                .recipientId(event.getPayload().getVendorId())
                .title("Order Completed - Payout Processing")
                .message("Booking " + event.getPayload().getOrderId() + " marked complete. Escrow funds will be released.")
                .channel("IN_APP")
                .build());
    }
}
