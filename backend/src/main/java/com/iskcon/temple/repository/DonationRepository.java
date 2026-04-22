package com.iskcon.temple.repository;

import com.iskcon.temple.model.Donation;
import com.iskcon.temple.model.DonationStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface DonationRepository extends JpaRepository<Donation, Long> {

    Page<Donation> findByStatusOrderByCreatedAtDesc(DonationStatus status, Pageable pageable);

    @Query("SELECT SUM(d.amount) FROM Donation d WHERE d.status = 'SUCCESS' AND d.createdAt >= :startDate")
    BigDecimal sumAmountByStatusAndCreatedAtAfter(@Param("startDate") LocalDateTime startDate);

    List<Donation> findByStatusAndCreatedAtBefore(DonationStatus status, LocalDateTime dateTime);

    @Query("SELECT COALESCE(SUM(d.amount), 0) FROM Donation d WHERE d.status = 'SUCCESS'")
    BigDecimal sumAllSuccessfulDonations();

    @Query("SELECT COALESCE(SUM(d.amount), 0) FROM Donation d WHERE d.status = 'SUCCESS' AND d.createdAt >= :startDate AND d.createdAt < :endDate")
    BigDecimal sumSuccessfulDonationsBetween(@Param("startDate") LocalDateTime startDate,
            @Param("endDate") LocalDateTime endDate);
}
