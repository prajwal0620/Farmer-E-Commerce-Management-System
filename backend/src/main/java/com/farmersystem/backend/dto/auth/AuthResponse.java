package com.farmersystem.backend.dto.auth;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class AuthResponse {
    private String token;
    private String role;   // FARMER/ADMIN
    private Long id;
    private String name;
    private String phone;
    private String email;
}