package com.farmersystem.backend.controller;

import com.farmersystem.backend.model.Notification;
import com.farmersystem.backend.repository.NotificationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/farmers/{farmerId}/notifications")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class FarmerNotificationController {

    private final NotificationRepository notificationRepository;

    @GetMapping
    public ResponseEntity<List<Notification>> list(@PathVariable Long farmerId) {
        // Simple: return all notifications; baad me targetType/grade logic laga sakte ho.
        return ResponseEntity.ok(notificationRepository.findAll());
    }
}