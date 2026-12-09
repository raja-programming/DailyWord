package dailyword.entity;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "daily_readings")
public class DailyReading {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "reading_date")
    private LocalDate readingDate;

    private String title;

    @Column(name = "first_reading")
    private String firstReading;

    @Column(name = "second_reading")
    private String secondReading;

    @Column(columnDefinition = "TEXT")
    private String psalm;

    @Column(columnDefinition = "TEXT")
    private String gospel;

    @Column(name = "source_name", nullable = false)
    private String sourceName;

    @Column(name = "source_url", nullable = false, length = 1000)
    private String sourceUrl;

    @Column(name = "license_note", nullable = false)
    private String licenseNote;

    public Long getId() { return id; }
    public LocalDate getReadingDate() { return readingDate; }
    public String getTitle() { return title; }
    public String getFirstReading() { return firstReading; }
    public String getSecondReading() { return secondReading; }
    public String getPsalm() { return psalm; }
    public String getGospel() { return gospel; }
    public String getSourceName() { return sourceName; }
    public String getSourceUrl() { return sourceUrl; }
    public String getLicenseNote() { return licenseNote; }
}
