package com.dailyword.entity;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Entity @Table(name = "daily_readings", uniqueConstraints = @UniqueConstraint(columnNames = "reading_date"))
public class Reading {
  @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
  @Column(name = "reading_date", nullable = false) private LocalDate readingDate;
  private String title;
  @Column(nullable = false) private String sourceName;
  @Column(nullable = false, length = 1000) private String sourceUrl;
  @Column(nullable = false) private String licenseNote;
  @OneToMany(mappedBy = "reading", cascade = CascadeType.ALL, orphanRemoval = true) @OrderBy("displayOrder") private List<ReadingSection> sections = new ArrayList<>();
  public Long getId(){return id;} public LocalDate getReadingDate(){return readingDate;} public void setReadingDate(LocalDate v){readingDate=v;}
  public String getTitle(){return title;} public void setTitle(String v){title=v;} public String getSourceName(){return sourceName;} public void setSourceName(String v){sourceName=v;}
  public String getSourceUrl(){return sourceUrl;} public void setSourceUrl(String v){sourceUrl=v;} public String getLicenseNote(){return licenseNote;} public void setLicenseNote(String v){licenseNote=v;}
  public List<ReadingSection> getSections(){return sections;}
}
