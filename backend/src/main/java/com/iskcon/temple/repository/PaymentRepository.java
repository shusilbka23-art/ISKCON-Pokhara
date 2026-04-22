package com.iskcon.temple.repository;

import com.iskcon.temple.model.Donation;
import com.iskcon.temple.model.Payment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface PaymentRepository extends JpaRepository<Payment, Long> {
    Optional<Payment> findByTransactionUuid(String transactionUuid);
    Optional<Payment> findByDonation(Donation donation);
}
