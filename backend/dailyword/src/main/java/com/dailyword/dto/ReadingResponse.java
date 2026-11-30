package com.dailyword.dto;
import com.dailyword.entity.*; import java.time.LocalDate; import java.util.List;
public record ReadingResponse(LocalDate date,String title,String sourceName,String sourceUrl,String licenseNote,List<Section> sections){
 public record Section(String type,String reference,String content){}
 public static ReadingResponse from(Reading r){return new ReadingResponse(r.getReadingDate(),r.getTitle(),r.getSourceName(),r.getSourceUrl(),r.getLicenseNote(),r.getSections().stream().map(s->new Section(s.getSectionType(),s.getReference(),s.getContent())).toList());}
}
