package com.iskcon.temple.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.iskcon.temple.model.Donation;
import com.iskcon.temple.model.DonationStatus;
import com.iskcon.temple.model.Payment;
import com.iskcon.temple.model.User;
import com.iskcon.temple.repository.DonationRepository;
import com.iskcon.temple.repository.PaymentRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.time.temporal.TemporalAdjusters;
import java.util.Base64;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
public class DonationService {

    private final DonationRepository donationRepository;
    private final PaymentRepository paymentRepository;
    private final ObjectMapper objectMapper;
    private final EmailService emailService;

    @Value("${esewa.secret}")
    private String secretKey;

    @Value("${esewa.product-code}")
    private String productCode;

    public DonationService(DonationRepository donationRepository, PaymentRepository paymentRepository, ObjectMapper objectMapper, EmailService emailService) {
        this.donationRepository = donationRepository;
        this.paymentRepository = paymentRepository;
        this.objectMapper = objectMapper;
        this.emailService = emailService;
    }

    @Transactional
    public Map<String, String> initiateDonation(User user, BigDecimal amount, String tag, String message, String successUrl, String failureUrl) {
        Donation donation = new Donation(user, amount, tag, message, DonationStatus.PENDING);
        donation = donationRepository.save(donation);

        String transactionUuid = UUID.randomUUID().toString() + "-" + donation.getId();
        Payment payment = new Payment(donation, transactionUuid, amount, DonationStatus.PENDING);
        paymentRepository.save(payment);

        // eSewa v2 prefers 2 decimal places or consistent plain string representation
        String formattedAmount = amount.setScale(2, java.math.RoundingMode.HALF_UP).toPlainString();

        String signatureMessage = String.format("total_amount=%s,transaction_uuid=%s,product_code=%s",
                formattedAmount, transactionUuid, productCode);

        System.out.println("DEBUG: Esewa Signature Message: " + signatureMessage);
        String signature = generateSignature(signatureMessage);
        System.out.println("DEBUG: Generated Signature: " + signature);

        Map<String, String> formData = new HashMap<>();
        formData.put("amount", formattedAmount);
        formData.put("tax_amount", "0");
        formData.put("total_amount", formattedAmount);
        formData.put("transaction_uuid", transactionUuid);
        formData.put("product_code", productCode);
        formData.put("product_service_charge", "0");
        formData.put("product_delivery_charge", "0");
        formData.put("success_url", successUrl);
        formData.put("failure_url", failureUrl);
        formData.put("signed_field_names", "total_amount,transaction_uuid,product_code");
        formData.put("signature", signature);

        return formData;
    }

    @Transactional
    public void verifyDonation(String data) {
        try {
            System.out.println("DEBUG: Verifying donation with data: " + data);
            String decodedJson = new String(Base64.getDecoder().decode(data), StandardCharsets.UTF_8);
            System.out.println("DEBUG: Decoded Payload: " + decodedJson);
            
            Map<String, Object> responseMap = objectMapper.readValue(decodedJson, new TypeReference<Map<String, Object>>() {});
            
            String transactionUuid = (String) responseMap.get("transaction_uuid");
            String status = (String) responseMap.get("status");
            String esewaRefId = (String) responseMap.get("transaction_code");
            
            System.out.println("DEBUG: Transaction UUID: " + transactionUuid + ", Status: " + status);

            if ("COMPLETE".equalsIgnoreCase(status)) {
                Payment payment = paymentRepository.findByTransactionUuid(transactionUuid)
                        .orElseThrow(() -> new RuntimeException("Payment record not found for UUID: " + transactionUuid));
                
                payment.setStatus(DonationStatus.SUCCESS);
                payment.setEsewaRefId(esewaRefId);
                payment.setPaymentMethod("Esewa");
                paymentRepository.save(payment);
                
                Donation donation = payment.getDonation();
                donation.setStatus(DonationStatus.SUCCESS);
                donationRepository.save(donation);
                System.out.println("DEBUG: Donation " + donation.getId() + " marked as SUCCESS");

                // Send automated email receipt
                try {
                    emailService.sendDonationReceipt(
                        donation.getUser().getEmail(), 
                        donation.getUser().getFullName(), 
                        donation.getAmount(), 
                        esewaRefId,
                        donation.getTag(),
                        donation.getMessage()
                    );
                } catch (Exception e) {
                    System.err.println("CRITICAL: Failed to send donation receipt: " + e.getMessage());
                }
            } else {
                System.out.println("DEBUG: Payment status was not COMPLETE: " + status);
            }
        } catch (Exception e) {
            System.err.println("DEBUG: Verification failed with exception: " + e.getMessage());
            e.printStackTrace();
            throw new RuntimeException("Verification failed: " + e.getMessage());
        }
    }

    public Page<Donation> getLatestDonations(Pageable pageable) {
        return donationRepository.findByStatusOrderByCreatedAtDesc(DonationStatus.SUCCESS, pageable);
    }

    public Map<String, BigDecimal> getDonationStats() {
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime startOfMonth = now.with(TemporalAdjusters.firstDayOfMonth()).withHour(0).withMinute(0).withSecond(0);
        LocalDateTime startOfYear = now.with(TemporalAdjusters.firstDayOfYear()).withHour(0).withMinute(0).withSecond(0);

        BigDecimal monthTotal = donationRepository.sumAmountByStatusAndCreatedAtAfter(startOfMonth);
        BigDecimal yearTotal = donationRepository.sumAmountByStatusAndCreatedAtAfter(startOfYear);

        Map<String, BigDecimal> stats = new HashMap<>();
        stats.put("thisMonth", monthTotal != null ? monthTotal : BigDecimal.ZERO);
        stats.put("thisYear", yearTotal != null ? yearTotal : BigDecimal.ZERO);
        return stats;
    }

    private String generateSignature(String message) {
        try {
            Mac sha256_HMAC = Mac.getInstance("HmacSHA256");
            SecretKeySpec secret_key = new SecretKeySpec(secretKey.getBytes(StandardCharsets.UTF_8), "HmacSHA256");
            sha256_HMAC.init(secret_key);
            return Base64.getEncoder().encodeToString(sha256_HMAC.doFinal(message.getBytes(StandardCharsets.UTF_8)));
        } catch (Exception e) {
            throw new RuntimeException("Signature generation failed");
        }
    }

    @Transactional
    public void cleanupAbandonedDonations() {
        LocalDateTime tenMinutesAgo = LocalDateTime.now().minusMinutes(10);
        List<Donation> abandoned = donationRepository.findByStatusAndCreatedAtBefore(DonationStatus.PENDING, tenMinutesAgo);
        if (!abandoned.isEmpty()) {
            for (Donation d : abandoned) {
                paymentRepository.findByDonation(d).ifPresent(paymentRepository::delete);
                donationRepository.delete(d);
            }
        }
    }
}
