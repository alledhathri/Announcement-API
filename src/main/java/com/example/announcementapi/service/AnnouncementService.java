package com.example.announcementapi.service;

import com.example.announcementapi.dto.AnnouncementRequest;
import com.example.announcementapi.dto.AnnouncementResponse;
import com.example.announcementapi.entity.Announcement;
import com.example.announcementapi.exception.BadRequestException;
import com.example.announcementapi.exception.ResourceNotFoundException;
import com.example.announcementapi.repository.AnnouncementRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.LocalDate;
import java.util.List;

@Service
@Transactional
public class AnnouncementService {

    private final AnnouncementRepository announcementRepository;
    private final Clock clock;

    public AnnouncementService(AnnouncementRepository announcementRepository, Clock clock) {
        this.announcementRepository = announcementRepository;
        this.clock = clock;
    }

    public AnnouncementResponse create(AnnouncementRequest request) {
        validateDateRange(request);
        Announcement announcement = new Announcement(
                request.title(), request.message(), request.startDate(), request.endDate());
        return AnnouncementResponse.from(announcementRepository.save(announcement));
    }

    @Transactional(readOnly = true)
    public List<AnnouncementResponse> findAll() {
        return announcementRepository.findAll()
                .stream()
                .map(AnnouncementResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public AnnouncementResponse findById(Long id) {
        return AnnouncementResponse.from(findAnnouncement(id));
    }

    @Transactional(readOnly = true)
    public List<AnnouncementResponse> findVisible() {
        LocalDate today = LocalDate.now(clock);
        // Both date comparisons are inclusive, so announcements starting or ending today are visible.
        return announcementRepository
                .findByStartDateLessThanEqualAndEndDateGreaterThanEqualOrderByStartDateAsc(today, today)
                .stream()
                .map(AnnouncementResponse::from)
                .toList();
    }

    public AnnouncementResponse update(Long id, AnnouncementRequest request) {
        validateDateRange(request);
        Announcement announcement = findAnnouncement(id);
        announcement.update(request.title(), request.message(), request.startDate(), request.endDate());
        return AnnouncementResponse.from(announcementRepository.save(announcement));
    }

    public void delete(Long id) {
        Announcement announcement = findAnnouncement(id);
        announcementRepository.delete(announcement);
    }

    private Announcement findAnnouncement(Long id) {
        return announcementRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Announcement with id " + id + " was not found"));
    }

    private void validateDateRange(AnnouncementRequest request) {
        if (request.startDate() != null && request.endDate() != null
                && request.endDate().isBefore(request.startDate())) {
            throw new BadRequestException("End date cannot be before start date");
        }
    }
}
