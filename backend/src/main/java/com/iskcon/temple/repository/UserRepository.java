package com.iskcon.temple.repository;

import com.iskcon.temple.dto.UserResponse;
import com.iskcon.temple.model.Donation;
import com.iskcon.temple.model.User;
import com.iskcon.temple.model.UserRole;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
    Optional<User> findByFullName(String fullName);
    Optional<User> findByEmailOrFullName(String email, String fullName);
    long countByRole(UserRole role);

    @Query("SELECT new com.iskcon.temple.dto.UserResponse(u.id, u.fullName, u.email, u.role, " +
           "COALESCE((SELECT SUM(d.amount) FROM Donation d WHERE d.user = u AND d.status = 'SUCCESS'), 0)) " +
           "FROM User u")
    List<UserResponse> findAllWithTotalDonations();
}
