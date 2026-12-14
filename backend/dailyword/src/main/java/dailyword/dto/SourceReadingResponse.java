package dailyword.dto;

import java.time.LocalDate;

public record SourceReadingResponse(
        LocalDate readingDate,
        String liturgicalDay,
        String liturgicalTitle,
        String firstReading,
        String secondReading,
        String psalm,
        String preGospel,
        String gospel,
        String firstReadingText,
        String secondReadingText,
        String psalmText,
        String preGospelText,
        String gospelText,
        String sourceName,
        String sourceUrl,
        String licenseNote
) {
}
