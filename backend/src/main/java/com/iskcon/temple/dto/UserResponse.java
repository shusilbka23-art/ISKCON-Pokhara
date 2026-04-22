package com.iskcon.temple.dto;

import com.iskcon.temple.model.UserRole;
import java.math.BigDecimal;

public class UserResponse {
    private Long id;
    private String fullName;
    private String email;
    private UserRole role;
    private BigDecimal totalDonation;

    public UserResponse(Long id, String fullName, String email, UserRole role, BigDecimal totalDonation) {
        this.id = id;
        this.fullName = fullName;
        this.email = email;
        this.role = role;
        this.totalDonation = totalDonation != null ? totalDonation : BigDecimal.ZERO;
    }

    // Getters
    public Long getId() { return id; }
    public String getFullName() { return fullName; }
    public String getEmail() { return email; }
    public UserRole getRole() { return role; }
    public BigDecimal getTotalDonation() { return totalDonation; }
}
