package com.agrirent.common.ai;

public interface NotificationSender {
    void sendSms(String phone, String message);
    void sendPush(String userId, String title, String body);
}
