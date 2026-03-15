package com.farmersystem.backend.controller;

import com.farmersystem.backend.model.Notification;
import com.farmersystem.backend.repository.NotificationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.List;

@RestController
@RequestMapping("/api/admin/notifications")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class AdminNotificationController {

    private final NotificationRepository notificationRepository;

    @PostMapping
    public ResponseEntity<Notification> create(@RequestBody Notification n) {
        n.setId(null);
        n.setCreatedAt(Instant.now());
        if (n.getStatus() == null) n.setStatus("Queued");
        return ResponseEntity.ok(notificationRepository.save(n));
    }

    @GetMapping
    public ResponseEntity<List<Notification>> list() {
        return ResponseEntity.ok(
                notificationRepository.findAll()
        );
    }
}