package com.iskcon.temple.service;

import com.iskcon.temple.dto.AuthRequest;
import com.iskcon.temple.dto.AuthResponse;
import com.iskcon.temple.dto.RegisterRequest;
import com.iskcon.temple.model.User;
import com.iskcon.temple.model.UserRole;
import com.iskcon.temple.repository.UserRepository;
import com.iskcon.temple.util.JwtUtils;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtils jwtUtils;
    private final AuthenticationManager authenticationManager;

    public AuthService(UserRepository userRepository, 
                       PasswordEncoder passwordEncoder, 
                       JwtUtils jwtUtils, 
                       AuthenticationManager authenticationManager) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtils = jwtUtils;
        this.authenticationManager = authenticationManager;
    }

    public AuthResponse register(RegisterRequest request) {
        if (userRepository.findByEmailOrFullName(request.email(), request.fullName()).isPresent()) {
            throw new RuntimeException("Email or Full Name already registered!");
        }
        
        // Enforce USER role
        User user = new User(
                request.email(), 
                request.fullName(),
                passwordEncoder.encode(request.password()), 
                UserRole.USER
        );
        userRepository.save(user);

        var accessToken = jwtUtils.generateAccessToken(user);
        var refreshToken = jwtUtils.generateRefreshToken(user);

        return new AuthResponse(
                accessToken, 
                refreshToken, 
                user.getEmail(), 
                user.getFullName(),
                user.getRole().name()
        );
    }

    public AuthResponse login(AuthRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.identifier(),
                        request.password()
                )
        );
        User user = userRepository.findByEmailOrFullName(request.identifier(), request.identifier())
                .orElseThrow(() -> new UsernameNotFoundException("User not found"));

        var accessToken = jwtUtils.generateAccessToken(user);
        var refreshToken = jwtUtils.generateRefreshToken(user);

        return new AuthResponse(
                accessToken, 
                refreshToken, 
                user.getEmail(), 
                user.getFullName(),
                user.getRole().name()
        );
    }

    public AuthResponse refreshToken(String refreshToken) {
        // Clean the token (remove quotes if sent as JSON string and trim whitespace)
        String cleanedToken = refreshToken.replace("\"", "").trim();
        
        System.out.println("LOG: Refresh token request received for token: " + 
            (cleanedToken.length() > 10 ? cleanedToken.substring(0, 10) + "..." : "short_token"));
        
        String email = jwtUtils.extractUsername(cleanedToken);
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new UsernameNotFoundException("User not found"));

        if (jwtUtils.isTokenValid(cleanedToken, user)) {
            var accessToken = jwtUtils.generateAccessToken(user);
            System.out.println("LOG: Token successfully refreshed for user: " + email);
            return new AuthResponse(
                    accessToken, 
                    cleanedToken, 
                    user.getEmail(), 
                    user.getFullName(),
                    user.getRole().name()
            );
        }
        System.err.println("LOG: Invalid refresh token for user: " + email);
        return null;
    }
}
