package com.example.announcementapi.dto;

import com.example.announcementapi.entity.Announcement;

import java.time.LocalDate;
import java.time.LocalDateTime;

public record AnnouncementResponse(
        Long id,
        String title,
        String message,
        LocalDate startDate,
        LocalDate endDate,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
    public static AnnouncementResponse from(Announcement announcement) {
        return new AnnouncementResponse(
                announcement.getId(),
                announcement.getTitle(),
                announcement.getMessage(),
                announcement.getStartDate(),
                announcement.getEndDate(),
                announcement.getCreatedAt(),
                announcement.getUpdatedAt()
        );
    }
}
