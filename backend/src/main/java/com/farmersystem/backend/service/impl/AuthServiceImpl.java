package com.farmersystem.backend.service.impl;

import com.farmersystem.backend.dto.auth.*;
import com.farmersystem.backend.model.Admin;
import com.farmersystem.backend.model.Farmer;
import com.farmersystem.backend.model.OtpLog;
import com.farmersystem.backend.repository.AdminRepository;
import com.farmersystem.backend.repository.FarmerRepository;
import com.farmersystem.backend.repository.OtpLogRepository;
import com.farmersystem.backend.security.JwtService;
import com.farmersystem.backend.service.AuthService;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Map;
import java.util.Random;

@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private final FarmerRepository farmerRepository;
    private final AdminRepository adminRepository;
    private final OtpLogRepository otpLogRepository;
    private final JwtService jwtService;
    private final PasswordEncoder passwordEncoder;
    private final Random random = new Random();

    // ---------- OTP HELPERS ----------

    private String generateOtp() {
        return String.format("%06d", random.nextInt(1_000_000));
    }

    @Override
    public String sendRegistrationOtp(String phone) {
        String otp = generateOtp();
        Instant now = Instant.now();

        OtpLog log = OtpLog.builder()
                .phone(phone)
                .otp(otp)
                .purpose("REGISTER")
                .createdAt(now)
                .expiresAt(now.plus(10, ChronoUnit.MINUTES))
                .verified(false)
                .build();
        otpLogRepository.save(log);

        System.out.println("DEBUG REGISTER OTP for " + phone + ": " + otp);
        return otp;
    }

    @Override
    public String sendForgotPasswordOtp(String phone) {
        // ensure farmer exists
        farmerRepository.findByPhone(phone)
                .orElseThrow(() -> new RuntimeException("Farmer not found with given phone."));

        String otp = generateOtp();
        Instant now = Instant.now();

        OtpLog log = OtpLog.builder()
                .phone(phone)
                .otp(otp)
                .purpose("FORGOT_PASSWORD")
                .createdAt(now)
                .expiresAt(now.plus(10, ChronoUnit.MINUTES))
                .verified(false)
                .build();
        otpLogRepository.save(log);

        System.out.println("DEBUG FORGOT-PASSWORD OTP for " + phone + ": " + otp);
        return otp;
    }

    @Override
    @Transactional
    public void resetFarmerPassword(FarmerForgotPasswordRequest request) {
        OtpLog latest = otpLogRepository
                .findTopByPhoneAndPurposeAndVerifiedFalseOrderByCreatedAtDesc(
                        request.getPhone(), "FORGOT_PASSWORD")
                .orElseThrow(() -> new RuntimeException("OTP not found."));

        if (latest.getExpiresAt().isBefore(Instant.now())) {
            throw new RuntimeException("OTP expired.");
        }
        if (!latest.getOtp().equals(request.getOtp())) {
            throw new RuntimeException("Invalid OTP.");
        }

        latest.setVerified(true);
        otpLogRepository.save(latest);

        Farmer farmer = farmerRepository.findByPhone(request.getPhone())
                .orElseThrow(() -> new RuntimeException("Farmer not found."));

        farmer.setPasswordHash(passwordEncoder.encode(request.getNewPassword()));
        farmerRepository.save(farmer);
    }

    // ---------- REGISTER / LOGIN ----------

    @Override
    @Transactional
    public AuthResponse registerFarmer(FarmerRegisterRequest request) {
        OtpLog latest = otpLogRepository
                .findTopByPhoneAndPurposeAndVerifiedFalseOrderByCreatedAtDesc(
                        request.getPhone(), "REGISTER")
                .orElseThrow(() -> new RuntimeException("OTP not found."));

        if (latest.getExpiresAt().isBefore(Instant.now())) {
            throw new RuntimeException("OTP expired.");
        }
        if (!latest.getOtp().equals(request.getOtp())) {
            throw new RuntimeException("Invalid OTP.");
        }

        latest.setVerified(true);
        otpLogRepository.save(latest);

        if (farmerRepository.findByPhone(request.getPhone()).isPresent()) {
            throw new RuntimeException("Farmer already exists.");
        }

        Farmer farmer = Farmer.builder()
                .name(request.getName())
                .phone(request.getPhone())
                .village(request.getVillage())
                .district(request.getDistrict())
                .state(request.getState())
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .active(true)
                .build();

        farmer = farmerRepository.save(farmer);

        String token = jwtService.generateToken(
                farmer.getPhone(),
                Map.of("role", "FARMER", "id", farmer.getId(), "name", farmer.getName())
        );

        return new AuthResponse(token, "FARMER",
                farmer.getId(), farmer.getName(), farmer.getPhone(), null);
    }

    @Override
    public AuthResponse loginFarmer(FarmerLoginRequest request) {
        Farmer farmer = farmerRepository.findByPhone(request.getPhone())
                .orElseThrow(() -> new RuntimeException("Farmer not found."));

        if (!Boolean.TRUE.equals(farmer.getActive())) {
            throw new RuntimeException("Farmer disabled.");
        }
        if (!passwordEncoder.matches(request.getPassword(), farmer.getPasswordHash())) {
            throw new RuntimeException("Invalid password.");
        }

        String token = jwtService.generateToken(
                farmer.getPhone(),
                Map.of("role", "FARMER", "id", farmer.getId(), "name", farmer.getName())
        );

        return new AuthResponse(token, "FARMER",
                farmer.getId(), farmer.getName(), farmer.getPhone(), null);
    }

    @Override
    public AuthResponse loginAdmin(AdminLoginRequest request) {
        Admin admin = adminRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("Admin not found."));

        if (!Boolean.TRUE.equals(admin.getActive())) {
            throw new RuntimeException("Admin disabled.");
        }
        if (!passwordEncoder.matches(request.getPassword(), admin.getPasswordHash())) {
            throw new RuntimeException("Invalid password.");
        }

        String token = jwtService.generateToken(
                admin.getEmail(),
                Map.of("role", "ADMIN", "id", admin.getId(), "name", admin.getName())
        );

        return new AuthResponse(token, "ADMIN",
                admin.getId(), admin.getName(), null, admin.getEmail());
    }
}