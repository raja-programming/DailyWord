package com.dailyword.service;
import com.dailyword.dto.*; import com.dailyword.repository.ReadingRepository; import org.springframework.stereotype.Service; import java.time.*; import java.util.*;
@Service public class ReadingService { private final ReadingRepository repo; public ReadingService(ReadingRepository repo){this.repo=repo;}
 public Optional<ReadingResponse> byDate(LocalDate d){return repo.findByReadingDate(d).map(ReadingResponse::from);} public List<ArchiveItem> archive(int y){return repo.findByReadingDateBetweenOrderByReadingDate(LocalDate.of(y,1,1),LocalDate.of(y,12,31)).stream().map(ArchiveItem::from).toList();}}
