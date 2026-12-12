package com.example.announcementapi.controller;

import com.example.announcementapi.dto.AnnouncementRequest;
import com.example.announcementapi.dto.AnnouncementResponse;
import com.example.announcementapi.service.AnnouncementService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/announcements")
public class AnnouncementController {

    private final AnnouncementService announcementService;

    public AnnouncementController(AnnouncementService announcementService) {
        this.announcementService = announcementService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public AnnouncementResponse create(@Valid @RequestBody AnnouncementRequest request) {
        return announcementService.create(request);
    }

    @GetMapping
    public List<AnnouncementResponse> findAll() {
        return announcementService.findAll();
    }

    @GetMapping("/{id}")
    public AnnouncementResponse findById(@PathVariable Long id) {
        return announcementService.findById(id);
    }

    @PutMapping("/{id}")
    public AnnouncementResponse update(
            @PathVariable Long id, @Valid @RequestBody AnnouncementRequest request) {
        return announcementService.update(id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        announcementService.delete(id);
    }

    @GetMapping("/visible")
    public List<AnnouncementResponse> findVisible() {
        return announcementService.findVisible();
    }
}
