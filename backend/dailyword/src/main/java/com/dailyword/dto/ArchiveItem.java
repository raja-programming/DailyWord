package com.dailyword.dto; import com.dailyword.entity.Reading; import java.time.LocalDate;
public record ArchiveItem(LocalDate date,String title){public static ArchiveItem from(Reading r){return new ArchiveItem(r.getReadingDate(),r.getTitle());}}
