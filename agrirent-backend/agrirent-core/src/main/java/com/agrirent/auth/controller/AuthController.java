package com.agrirent.auth.controller;

import com.agrirent.auth.dto.AuthDtos.*;
import com.agrirent.auth.entity.VendorKycProfile;
import com.agrirent.auth.service.AuthService;
import com.agrirent.common.dto.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
@Tag(name = "Authentication API", description = "Farmer and Vendor registration, OTP verification, PIN login and KYC")
public class AuthController {

    private final AuthService authService;

    @PostMapping("/register/farmer")
    @Operation(summary = "Register farmer account with phone and PIN")
    public ResponseEntity<ApiResponse<AuthResponse>> registerFarmer(@Valid @RequestBody FarmerRegisterRequest request) {
        return ResponseEntity.ok(ApiResponse.ok(authService.registerFarmer(request), "Farmer registered successfully"));
    }

    @PostMapping("/otp/verify")
    @Operation(summary = "Verify OTP code for phone authentication")
    public ResponseEntity<ApiResponse<AuthResponse>> verifyOtp(@Valid @RequestBody OtpVerifyRequest request) {
        return ResponseEntity.ok(ApiResponse.ok(authService.verifyOtp(request), "OTP verified successfully"));
    }

    @PostMapping("/login")
    @Operation(summary = "Login with phone number and PIN")
    public ResponseEntity<ApiResponse<AuthResponse>> login(@Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(ApiResponse.ok(authService.login(request), "Login successful"));
    }

    @PostMapping("/refresh")
    @Operation(summary = "Refresh JWT access token using refresh token")
    public ResponseEntity<ApiResponse<AuthResponse>> refresh(@Valid @RequestBody TokenRefreshRequest request) {
        return ResponseEntity.ok(ApiResponse.ok(authService.refreshToken(request), "Token refreshed"));
    }

    @PostMapping("/vendor/kyc")
    @Operation(summary = "Submit vendor KYC verification documents")
    public ResponseEntity<ApiResponse<VendorKycProfile>> submitKyc(@Valid @RequestBody VendorKycRequest request) {
        return ResponseEntity.ok(ApiResponse.ok(authService.submitVendorKyc(request), "KYC submitted successfully"));
    }
}
