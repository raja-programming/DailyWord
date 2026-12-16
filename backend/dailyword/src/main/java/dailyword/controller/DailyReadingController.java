package dailyword.controller;

import dailyword.dto.SourceReadingResponse;
import dailyword.entity.DailyReading;
import dailyword.service.CatholicGalleryApiService;
import dailyword.service.DailyReadingService;
import dailyword.service.TamilLectionaryService;
import dailyword.service.LiturgicalCalendarService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/readings")
@CrossOrigin(origins = {"http://localhost:5173", "https://daily-word-dusky.vercel.app"})
public class DailyReadingController {

    private final DailyReadingService service;
    private final CatholicGalleryApiService catholicGalleryService;
    private final TamilLectionaryService lectionaryService;
    private final LiturgicalCalendarService calendarService;

    public DailyReadingController(
            DailyReadingService service,
            CatholicGalleryApiService catholicGalleryService,
            TamilLectionaryService lectionaryService,
            LiturgicalCalendarService calendarService) {
        this.service = service;
        this.catholicGalleryService = catholicGalleryService;
        this.lectionaryService = lectionaryService;
        this.calendarService = calendarService;
    }

    @GetMapping("/{date}")
    public ResponseEntity<DailyReading> getReading(
            @PathVariable LocalDate date) {
        return service.getReading(date)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/source/{date}")
    public ResponseEntity<SourceReadingResponse> getSourceReading(
            @PathVariable LocalDate date) {

        LiturgicalCalendarService.CalendarDay calendar =
                calendarService.getCalendarDay(date);

        return ResponseEntity.ok(
                lectionaryService.getReading(
                        date,
                        calendar.dayCode(),
                        calendar.cycle()
                )
        );
    }

    @GetMapping("/archive/{year}")
    public List<DailyReading> getArchive(@PathVariable int year) {
        return service.getArchive(year);
    }
}
