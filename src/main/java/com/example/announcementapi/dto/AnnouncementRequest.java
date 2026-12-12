package com.example.announcementapi.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record AnnouncementRequest(
        @NotBlank(message = "Title is required")
        @Size(max = 150, message = "Title cannot be longer than 150 characters")
        String title,

        @NotBlank(message = "Message is required")
        @Size(max = 2000, message = "Message cannot be longer than 2000 characters")
        String message,

        @NotNull(message = "Start date is required")
        LocalDate startDate,

        @NotNull(message = "End date is required")
        LocalDate endDate
) {
}
