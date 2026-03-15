package com.farmersystem.backend.config;

import com.farmersystem.backend.model.Admin;
import com.farmersystem.backend.repository.AdminRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.security.crypto.password.PasswordEncoder;

@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final AdminRepository adminRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        // Agar table me koi admin nahi hai to ek default admin create karo
        if (adminRepository.count() == 0) {
            Admin admin = Admin.builder()
                    .name("Super Admin")
                    .email("admin@smartfarm.com")   // 👈 ye hoga admin ka login email
                    .passwordHash(passwordEncoder.encode("admin123")) // 👈 password: admin123
                    .active(true)
                    .build();

            adminRepository.save(admin);

            System.out.println("Default admin created: admin@smartfarm.com / admin123");
        }
    }
}