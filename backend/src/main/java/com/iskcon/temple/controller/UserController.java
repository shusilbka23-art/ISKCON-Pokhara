package com.iskcon.temple.controller;

import com.iskcon.temple.dto.UserResponse;
import com.iskcon.temple.model.User;
import com.iskcon.temple.model.UserRole;
import com.iskcon.temple.repository.UserRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users")
@PreAuthorize("hasRole('ADMIN')")
public class UserController {

    private final UserRepository userRepository;

    public UserController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @GetMapping
    public ResponseEntity<List<UserResponse>> getAllUsers() {
        return ResponseEntity.ok(userRepository.findAllWithTotalDonations());
    }

    @PutMapping("/{id}/role")
    public ResponseEntity<String> updateUserRole(@PathVariable Long id, @RequestBody String role) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        // Remove quotes if present from JSON string
        String roleStr = role.replace("\"", "").trim();
        user.setRole(UserRole.valueOf(roleStr));
        userRepository.save(user);
        return ResponseEntity.ok("User role updated successfully");
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteUser(@PathVariable Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        if (user.getRole() == UserRole.ADMIN) {
            return ResponseEntity.badRequest().body("Security Restriction: Admin cannot delete another administrator.");
        }
        
        userRepository.delete(user);
        return ResponseEntity.ok("User deleted successfully");
    }
}
