
package dailyword.dto;

import java.time.LocalDate;

public record SourceReadingResponse(
        LocalDate readingDate,
        String liturgicalDay,

        // Bible references
        String firstReading,
        String psalm,
        String preGospel,
        String gospel,

        // Full Tamil reading texts
        String firstReadingText,
        String psalmText,
        String preGospelText,
        String gospelText,

        String sourceName,
        String sourceUrl,
        String licenseNote
) {
}
