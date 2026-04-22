package com.iskcon.temple.service;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
public class DonationCleanupTask {

    private final DonationService donationService;

    public DonationCleanupTask(DonationService donationService) {
        this.donationService = donationService;
    }

    // Run every minute
    @Scheduled(fixedRate = 60000)
    public void cleanup() {
        donationService.cleanupAbandonedDonations();
    }
}
