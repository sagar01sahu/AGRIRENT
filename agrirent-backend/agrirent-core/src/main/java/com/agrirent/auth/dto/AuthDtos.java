package com.agrirent.auth.dto;

import com.agrirent.common.dto.UserRole;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

public class AuthDtos {

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class FarmerRegisterRequest {
        @NotBlank(message = "Phone number is required")
        @Pattern(regexp = "^\\+?[1-9]\\d{9,14}$", message = "Invalid phone number")
        private String phone;
        private String pin;
        private String zoneId;
        @Builder.Default
        private String lang = "hi";
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class OtpVerifyRequest {
        @NotBlank(message = "Phone number is required")
        private String phone;
        @NotBlank(message = "OTP is required")
        private String otp;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class LoginRequest {
        @NotBlank(message = "Phone number is required")
        private String phone;
        @NotBlank(message = "PIN is required")
        private String pin;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class TokenRefreshRequest {
        @NotBlank(message = "Refresh token is required")
        private String refreshToken;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class VendorKycRequest {
        @NotBlank(message = "User ID is required")
        private String userId;
        private String businessName;
        private String documentsJson;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class AuthResponse {
        private String userId;
        private String phone;
        private UserRole role;
        private String zoneId;
        private String lang;
        private String accessToken;
        private String refreshToken;
        private long expiresIn;
    }
}
