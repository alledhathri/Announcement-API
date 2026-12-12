package com.example.announcementapi.service;

import com.example.announcementapi.dto.AnnouncementRequest;
import com.example.announcementapi.entity.Announcement;
import com.example.announcementapi.exception.BadRequestException;
import com.example.announcementapi.exception.ResourceNotFoundException;
import com.example.announcementapi.repository.AnnouncementRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotSame;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AnnouncementServiceTest {

    private static final LocalDate TODAY = LocalDate.of(2026, 12, 12);

    @Mock
    private AnnouncementRepository announcementRepository;

    private AnnouncementService announcementService;

    @BeforeEach
    void setUp() {
        Clock clock = Clock.fixed(
                Instant.parse("2026-12-12T12:00:00Z"),
                ZoneId.of("UTC")
        );
        announcementService = new AnnouncementService(announcementRepository, clock);
    }

    @Test
    void findVisibleUsesTodayForInclusiveDateFiltering() {
        Announcement announcement = new Announcement("Campus update", "Library hours", TODAY, TODAY);
        when(announcementRepository
                .findByStartDateLessThanEqualAndEndDateGreaterThanEqualOrderByStartDateAsc(TODAY, TODAY))
                .thenReturn(List.of(announcement));

        assertEquals(1, announcementService.findVisible().size());
        verify(announcementRepository)
                .findByStartDateLessThanEqualAndEndDateGreaterThanEqualOrderByStartDateAsc(TODAY, TODAY);
    }

    @Test
    void createRejectsEndDateBeforeStartDate() {
        AnnouncementRequest request = new AnnouncementRequest(
                "Title", "Message", TODAY.plusDays(2), TODAY.plusDays(1));

        assertThrows(BadRequestException.class, () -> announcementService.create(request));
    }

    @Test
    void repeatedCreateRequestsAreSavedAsSeparateAnnouncements() {
        AnnouncementRequest request = new AnnouncementRequest(
                "Title", "Message", TODAY, TODAY.plusDays(1));
        when(announcementRepository.save(any(Announcement.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        announcementService.create(request);
        announcementService.create(request);

        org.mockito.ArgumentCaptor<Announcement> savedAnnouncements =
                org.mockito.ArgumentCaptor.forClass(Announcement.class);
        verify(announcementRepository, times(2)).save(savedAnnouncements.capture());
        assertEquals(2, savedAnnouncements.getAllValues().size());
        assertNotSame(savedAnnouncements.getAllValues().get(0), savedAnnouncements.getAllValues().get(1));
    }

    @Test
    void findByIdReportsMissingAnnouncement() {
        when(announcementRepository.findById(42L)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> announcementService.findById(42L));
    }
}
