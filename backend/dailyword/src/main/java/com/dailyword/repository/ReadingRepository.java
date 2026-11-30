package com.dailyword.repository;
import com.dailyword.entity.Reading; import org.springframework.data.jpa.repository.JpaRepository; import java.time.LocalDate; import java.util.*;
public interface ReadingRepository extends JpaRepository<Reading,Long>{ Optional<Reading> findByReadingDate(LocalDate date); List<Reading> findByReadingDateBetweenOrderByReadingDate(LocalDate from, LocalDate to); }
