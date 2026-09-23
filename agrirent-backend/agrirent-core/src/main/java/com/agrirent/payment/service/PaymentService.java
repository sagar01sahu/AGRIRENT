package com.agrirent.payment.service;

import com.agrirent.common.exception.ResourceNotFoundException;
import com.agrirent.payment.dto.PaymentDtos.*;
import com.agrirent.payment.entity.EscrowWallet;
import com.agrirent.payment.entity.Transaction;
import com.agrirent.payment.repository.EscrowWalletRepository;
import com.agrirent.payment.repository.TransactionRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class PaymentService {

    private final TransactionRepository transactionRepository;
    private final EscrowWalletRepository escrowWalletRepository;

    @Transactional
    public PaymentInitiationResponse initiatePayment(InitiatePaymentRequest request) {
        // Check idempotency if key provided
        if (request.getIdempotencyKey() != null && !request.getIdempotencyKey().isBlank()) {
            Optional<Transaction> existing = transactionRepository.findByIdempotencyKey(request.getIdempotencyKey());
            if (existing.isPresent()) {
                Transaction t = existing.get();
                return PaymentInitiationResponse.builder()
                        .transactionId(t.getId())
                        .bookingId(t.getBookingId())
                        .amount(t.getAmount())
                        .currency(t.getCurrency())
                        .gatewayOrderId(t.getGatewayOrderId())
                        .paymentStatus(t.getStatus())
                        .escrowStatus("HELD")
                        .checkoutUrl("https://checkout.agrirent.in/pay/" + t.getId())
                        .build();
            }
        }

        String txId = "tx_" + UUID.randomUUID().toString().substring(0, 8);
        String gatewayOrderId = "order_rzp_" + UUID.randomUUID().toString().substring(0, 8);

        Transaction transaction = Transaction.builder()
                .id(txId)
                .bookingId(request.getBookingId())
                .farmerId(request.getFarmerId())
                .vendorId(request.getVendorId())
                .amount(request.getAmount())
                .currency("INR")
                .status("INITIATED")
                .paymentMethod(request.getPaymentMethod() != null ? request.getPaymentMethod() : "UPI")
                .gatewayOrderId(gatewayOrderId)
                .idempotencyKey(request.getIdempotencyKey())
                .createdAt(Instant.now())
                .build();

        transactionRepository.save(transaction);

        // Platform fee 5%, vendor receives 95%
        double platformFee = Math.round(request.getAmount() * 0.05 * 100.0) / 100.0;
        double vendorAmount = request.getAmount() - platformFee;

        // Create or update Escrow Wallet
        EscrowWallet wallet = escrowWalletRepository.findByBookingId(request.getBookingId())
                .orElse(EscrowWallet.builder()
                        .id("escrow_" + UUID.randomUUID().toString().substring(0, 8))
                        .bookingId(request.getBookingId())
                        .totalAmount(request.getAmount())
                        .vendorAmount(vendorAmount)
                        .platformFee(platformFee)
                        .status("HELD")
                        .createdAt(Instant.now())
                        .build());
        escrowWalletRepository.save(wallet);

        return PaymentInitiationResponse.builder()
                .transactionId(txId)
                .bookingId(request.getBookingId())
                .amount(request.getAmount())
                .currency("INR")
                .gatewayOrderId(gatewayOrderId)
                .paymentStatus("INITIATED")
                .escrowStatus("HELD")
                .checkoutUrl("https://checkout.agrirent.in/pay/" + txId)
                .build();
    }

    @Transactional
    public Transaction verifyPayment(VerifyPaymentRequest request) {
        Transaction tx = transactionRepository.findById(request.getTransactionId())
                .orElseThrow(() -> new ResourceNotFoundException("Transaction not found: " + request.getTransactionId()));

        tx.setStatus("SUCCESS");
        tx.setGatewayPaymentId(request.getGatewayPaymentId());
        return transactionRepository.save(tx);
    }

    @Transactional
    public EscrowWallet releaseEscrow(String bookingId) {
        EscrowWallet wallet = escrowWalletRepository.findByBookingId(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Escrow wallet not found for booking: " + bookingId));

        if (!"HELD".equalsIgnoreCase(wallet.getStatus())) {
            throw new IllegalStateException("Escrow wallet is not in HELD state. Current: " + wallet.getStatus());
        }

        wallet.setStatus("RELEASED");
        wallet.setReleasedAt(Instant.now());
        log.info("Escrow released to vendor for booking {}: vendor payout = INR {}", bookingId, wallet.getVendorAmount());
        return escrowWalletRepository.save(wallet);
    }

    public List<Transaction> getTransactionsByFarmer(String farmerId) {
        return transactionRepository.findByFarmerId(farmerId);
    }

    public EscrowWallet getEscrowByBookingId(String bookingId) {
        return escrowWalletRepository.findByBookingId(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("No escrow found for booking: " + bookingId));
    }
}
