package com.agrirent.notification.controller;

import com.agrirent.common.dto.ApiResponse;
import com.agrirent.notification.dto.NotificationDtos.NotificationItem;
import com.agrirent.notification.dto.NotificationDtos.SendNotificationRequest;
import com.agrirent.notification.service.NotificationService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/notification")
@RequiredArgsConstructor
@Tag(name = "Notification API", description = "Farmer & vendor real-time notifications, event listener dispatch")
public class NotificationController {

    private final NotificationService notificationService;

    @PostMapping("/send")
    @Operation(summary = "Send a manual or system notification")
    public ResponseEntity<ApiResponse<NotificationItem>> sendNotification(@Valid @RequestBody SendNotificationRequest request) {
        NotificationItem item = notificationService.sendNotification(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok(item, "Notification dispatched"));
    }

    @GetMapping("/{recipientId}")
    @Operation(summary = "Get notification history for a user")
    public ResponseEntity<ApiResponse<List<NotificationItem>>> getNotifications(@PathVariable("recipientId") String recipientId) {
        return ResponseEntity.ok(ApiResponse.ok(notificationService.getNotificationsByRecipient(recipientId)));
    }
}
