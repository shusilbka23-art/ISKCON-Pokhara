package com.iskcon.temple.controller;

import com.iskcon.temple.model.Donation;
import com.iskcon.temple.model.User;
import com.iskcon.temple.repository.UserRepository;
import com.iskcon.temple.service.DonationService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.Map;

@RestController
@RequestMapping("/api/donations")
public class DonationController {

    private final DonationService donationService;
    private final UserRepository userRepository;

    public DonationController(DonationService donationService, UserRepository userRepository) {
        this.donationService = donationService;
        this.userRepository = userRepository;
    }

    @PostMapping("/initiate")
    public ResponseEntity<Map<String, String>> initiateDonation(
            @AuthenticationPrincipal UserDetails userDetails,
            @RequestBody Map<String, Object> request) {
        
        User user = userRepository.findByEmail(userDetails.getUsername())
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        BigDecimal amount = new BigDecimal(request.get("amount").toString());
        String tag = (String) request.get("tag");
        String message = (String) request.get("message");
        String successUrl = (String) request.get("successUrl");
        String failureUrl = (String) request.get("failureUrl");
        
        return ResponseEntity.ok(donationService.initiateDonation(user, amount, tag, message, successUrl, failureUrl));
    }

    @GetMapping("/verify")
    public ResponseEntity<String> verifyDonation(@RequestParam("data") String data) {
        donationService.verifyDonation(data);
        return ResponseEntity.ok("Donation verified successfully!");
    }

    @GetMapping("/latest")
    public ResponseEntity<Page<Donation>> getLatestDonations(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(donationService.getLatestDonations(PageRequest.of(page, size)));
    }

    @GetMapping("/stats")
    public ResponseEntity<Map<String, BigDecimal>> getDonationStats() {
        return ResponseEntity.ok(donationService.getDonationStats());
    }
}
