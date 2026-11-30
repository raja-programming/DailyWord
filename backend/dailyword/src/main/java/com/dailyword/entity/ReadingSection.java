package com.dailyword.entity;
import jakarta.persistence.*;
@Entity @Table(name="reading_sections") public class ReadingSection {
  @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
  @ManyToOne(optional=false) @JoinColumn(name="reading_id") private Reading reading;
  @Column(nullable=false) private String sectionType; @Column(nullable=false) private String reference; @Lob @Column(nullable=false) private String content; private int displayOrder;
  public String getSectionType(){return sectionType;} public String getReference(){return reference;} public String getContent(){return content;} public int getDisplayOrder(){return displayOrder;}
}
