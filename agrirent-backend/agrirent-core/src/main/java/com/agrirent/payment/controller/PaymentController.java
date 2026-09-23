package com.agrirent.payment.controller;

import com.agrirent.common.dto.ApiResponse;
import com.agrirent.payment.dto.PaymentDtos.*;
import com.agrirent.payment.entity.EscrowWallet;
import com.agrirent.payment.entity.Transaction;
import com.agrirent.payment.service.PaymentService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/payment")
@RequiredArgsConstructor
@Tag(name = "Payment & Escrow API", description = "UPI/Razorpay payment gateway, escrow wallet hold, and vendor payout release")
public class PaymentController {

    private final PaymentService paymentService;

    @PostMapping("/initiate")
    @Operation(summary = "Initiate payment and lock funds into escrow")
    public ResponseEntity<ApiResponse<PaymentInitiationResponse>> initiatePayment(
            @Valid @RequestBody InitiatePaymentRequest request) {
        PaymentInitiationResponse response = paymentService.initiatePayment(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok(response, "Payment initiated, escrow funds held"));
    }

    @PostMapping("/verify")
    @Operation(summary = "Verify payment gateway webhook / signature")
    public ResponseEntity<ApiResponse<Transaction>> verifyPayment(
            @Valid @RequestBody VerifyPaymentRequest request) {
        Transaction tx = paymentService.verifyPayment(request);
        return ResponseEntity.ok(ApiResponse.ok(tx, "Payment verified successfully"));
    }

    @PostMapping("/escrow/release")
    @Operation(summary = "Release escrow wallet to vendor after order completion")
    public ResponseEntity<ApiResponse<EscrowWallet>> releaseEscrow(
            @Valid @RequestBody ReleaseEscrowRequest request) {
        EscrowWallet wallet = paymentService.releaseEscrow(request.getBookingId());
        return ResponseEntity.ok(ApiResponse.ok(wallet, "Escrow funds released to vendor"));
    }

    @GetMapping("/farmer/{farmerId}")
    @Operation(summary = "List all transactions for a farmer")
    public ResponseEntity<ApiResponse<List<Transaction>>> getTransactionsByFarmer(@PathVariable("farmerId") String farmerId) {
        return ResponseEntity.ok(ApiResponse.ok(paymentService.getTransactionsByFarmer(farmerId)));
    }

    @GetMapping("/escrow/{bookingId}")
    @Operation(summary = "Get escrow wallet status by booking ID")
    public ResponseEntity<ApiResponse<EscrowWallet>> getEscrowStatus(@PathVariable("bookingId") String bookingId) {
        return ResponseEntity.ok(ApiResponse.ok(paymentService.getEscrowByBookingId(bookingId)));
    }
}
