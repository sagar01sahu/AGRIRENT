package com.agrirent.payment.repository;

import com.agrirent.payment.entity.EscrowWallet;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface EscrowWalletRepository extends JpaRepository<EscrowWallet, String> {
    Optional<EscrowWallet> findByBookingId(String bookingId);
}
