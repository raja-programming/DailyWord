
package dailyword.controller;

import dailyword.dto.SourceReadingResponse;
import dailyword.entity.DailyReading;
import dailyword.service.CatholicGalleryApiService;
import dailyword.service.DailyReadingService;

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

    public DailyReadingController(
            DailyReadingService service,
            CatholicGalleryApiService catholicGalleryService) {

        this.service = service;
        this.catholicGalleryService = catholicGalleryService;
    }

    // Existing database reading API
    @GetMapping("/{date}")
    public ResponseEntity<DailyReading> getReading(
            @PathVariable LocalDate date) {

        return service.getReading(date)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // New Catholic Gallery monthly JSON feed API
    @GetMapping(value = "/source/{date}", produces = "application/json;charset=UTF-8")
    public ResponseEntity<SourceReadingResponse> getSourceReading(
            @PathVariable LocalDate date) {

        return ResponseEntity.ok(
                catholicGalleryService.getReading(date)
        );
    }

    // Existing archive API
    @GetMapping("/archive/{year}")
    public List<DailyReading> getArchive(
            @PathVariable int year) {

        return service.getArchive(year);
    }
}

