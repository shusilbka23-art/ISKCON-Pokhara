package com.iskcon.temple.controller;

import com.iskcon.temple.model.UserRole;
import com.iskcon.temple.repository.*;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/stats")
public class StatsController {

    private final UserRepository userRepository;
    private final DonationRepository donationRepository;
    private final EventRepository eventRepository;
    private final EventRegistrationRepository eventRegistrationRepository;
    private final BlogRepository blogRepository;
    private final BlogLikeRepository blogLikeRepository;
    private final CommentRepository commentRepository;

    public StatsController(
            UserRepository userRepository,
            DonationRepository donationRepository,
            EventRepository eventRepository,
            EventRegistrationRepository eventRegistrationRepository,
            BlogRepository blogRepository,
            BlogLikeRepository blogLikeRepository,
            CommentRepository commentRepository
    ) {
        this.userRepository = userRepository;
        this.donationRepository = donationRepository;
        this.eventRepository = eventRepository;
        this.eventRegistrationRepository = eventRegistrationRepository;
        this.blogRepository = blogRepository;
        this.blogLikeRepository = blogLikeRepository;
        this.commentRepository = commentRepository;
    }

    @GetMapping
    public Map<String, Object> getStats() {
        Map<String, Object> stats = new HashMap<>();

        // --- User Stats ---
        long devotees = userRepository.countByRole(UserRole.USER);
        long admins = userRepository.countByRole(UserRole.ADMIN);
        stats.put("devotees", devotees);
        stats.put("admins", admins);
        stats.put("totalUsers", devotees + admins);

        // --- Donation Stats ---
        LocalDate today = LocalDate.now();
        LocalDateTime startOfToday = today.atStartOfDay();
        LocalDateTime endOfToday = today.plusDays(1).atStartOfDay();

        LocalDate firstDayOfMonth = today.withDayOfMonth(1);
        LocalDateTime startOfMonth = firstDayOfMonth.atStartOfDay();

        BigDecimal donationToday = donationRepository.sumSuccessfulDonationsBetween(startOfToday, endOfToday);
        BigDecimal donationThisMonth = donationRepository.sumSuccessfulDonationsBetween(startOfMonth, endOfToday);
        BigDecimal donationLifetime = donationRepository.sumAllSuccessfulDonations();

        stats.put("donationToday", donationToday != null ? donationToday : BigDecimal.ZERO);
        stats.put("donationThisMonth", donationThisMonth != null ? donationThisMonth : BigDecimal.ZERO);
        stats.put("donationLifetime", donationLifetime != null ? donationLifetime : BigDecimal.ZERO);

        // --- Event Registration Stats ---
        long eventRegToday = eventRegistrationRepository.countRegistrationsBetween(startOfToday, endOfToday);
        long eventRegThisMonth = eventRegistrationRepository.countRegistrationsBetween(startOfMonth, endOfToday);
        stats.put("eventRegistrationsToday", eventRegToday);
        stats.put("eventRegistrationsThisMonth", eventRegThisMonth);

        // --- Upcoming Events ---
        String todayStr = today.format(DateTimeFormatter.ISO_LOCAL_DATE);
        long upcomingEvents = eventRepository.countUpcomingEvents(todayStr);
        stats.put("upcomingEventsCount", upcomingEvents);

        // --- Blog Stats ---
        long totalBlogs = blogRepository.count();
        long totalLikes = blogLikeRepository.count();
        long totalComments = commentRepository.count();
        stats.put("totalBlogs", totalBlogs);
        stats.put("totalLikes", totalLikes);
        stats.put("totalComments", totalComments);

        return stats;
    }
}
