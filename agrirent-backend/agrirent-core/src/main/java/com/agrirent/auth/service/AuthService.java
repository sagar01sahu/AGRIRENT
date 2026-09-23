package com.agrirent.auth.service;

import com.agrirent.auth.dto.AuthDtos.*;
import com.agrirent.auth.entity.User;
import com.agrirent.auth.entity.VendorKycProfile;
import com.agrirent.auth.repository.UserRepository;
import com.agrirent.auth.repository.VendorKycProfileRepository;
import com.agrirent.common.dto.KycStatus;
import com.agrirent.common.dto.UserRole;
import com.agrirent.common.exception.ResourceNotFoundException;
import com.agrirent.common.security.JwtTokenProvider;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final VendorKycProfileRepository kycProfileRepository;
    private final JwtTokenProvider jwtTokenProvider;
    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    @Transactional
    public AuthResponse registerFarmer(FarmerRegisterRequest request) {
        String userId = "usr_" + UUID.randomUUID().toString().substring(0, 8);
        String pinHash = request.getPin() != null ? passwordEncoder.encode(request.getPin()) : null;

        User user = userRepository.findByPhone(request.getPhone()).orElse(null);
        if (user == null) {
            user = User.builder()
                    .id(userId)
                    .phone(request.getPhone())
                    .role(UserRole.FARMER)
                    .pinHash(pinHash)
                    .zoneId(request.getZoneId())
                    .lang(request.getLang() != null ? request.getLang() : "hi")
                    .otpCode("123456") // Mock OTP code for fast developer onboarding
                    .otpExpiry(Instant.now().plus(10, ChronoUnit.MINUTES))
                    .build();
            userRepository.save(user);
        }

        return generateTokensForUser(user);
    }

    @Transactional
    public AuthResponse verifyOtp(OtpVerifyRequest request) {
        User user = userRepository.findByPhone(request.getPhone())
                .orElseThrow(() -> new ResourceNotFoundException("User with phone not found: " + request.getPhone()));

        if (user.getOtpCode() == null || !user.getOtpCode().equals(request.getOtp())) {
            throw new IllegalArgumentException("Invalid OTP code");
        }
        if (user.getOtpExpiry() != null && user.getOtpExpiry().isBefore(Instant.now())) {
            throw new IllegalArgumentException("OTP has expired");
        }

        user.setOtpCode(null);
        user.setOtpExpiry(null);
        userRepository.save(user);

        return generateTokensForUser(user);
    }

    @Transactional
    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByPhone(request.getPhone())
                .orElseThrow(() -> new ResourceNotFoundException("User not found with phone: " + request.getPhone()));

        if (user.getPinHash() == null || !passwordEncoder.matches(request.getPin(), user.getPinHash())) {
            throw new IllegalArgumentException("Invalid PIN");
        }

        return generateTokensForUser(user);
    }

    @Transactional
    public AuthResponse refreshToken(TokenRefreshRequest request) {
        if (!jwtTokenProvider.validateToken(request.getRefreshToken())) {
            throw new IllegalArgumentException("Invalid or expired refresh token");
        }

        String userId = jwtTokenProvider.extractClaims(request.getRefreshToken()).getSubject();
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + userId));

        return generateTokensForUser(user);
    }

    @Transactional
    public VendorKycProfile submitVendorKyc(VendorKycRequest request) {
        VendorKycProfile profile = kycProfileRepository.findByUserId(request.getUserId())
                .orElse(VendorKycProfile.builder()
                        .id("kyc_" + UUID.randomUUID().toString().substring(0, 8))
                        .userId(request.getUserId())
                        .build());

        profile.setBusinessName(request.getBusinessName());
        profile.setDocumentsJson(request.getDocumentsJson());
        profile.setKycStatus(KycStatus.PENDING);

        return kycProfileRepository.save(profile);
    }

    private AuthResponse generateTokensForUser(User user) {
        String accessToken = jwtTokenProvider.generateAccessToken(
                user.getId(), user.getRole().name(), user.getZoneId(), user.getLang());
        String refreshToken = jwtTokenProvider.generateRefreshToken(user.getId());

        user.setRefreshTokenHash(passwordEncoder.encode(refreshToken));
        userRepository.save(user);

        return AuthResponse.builder()
                .userId(user.getId())
                .phone(user.getPhone())
                .role(user.getRole())
                .zoneId(user.getZoneId())
                .lang(user.getLang())
                .accessToken(accessToken)
                .refreshToken(refreshToken)
                .expiresIn(3600)
                .build();
    }
}
