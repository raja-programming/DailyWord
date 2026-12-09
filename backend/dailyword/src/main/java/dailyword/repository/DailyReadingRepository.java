package dailyword.repository;

import dailyword.entity.DailyReading;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface DailyReadingRepository extends JpaRepository<DailyReading, Long> {

    Optional<DailyReading> findByReadingDate(LocalDate readingDate);

    List<DailyReading> findAllByReadingDateBetweenOrderByReadingDateDesc(
        LocalDate startDate, LocalDate endDate
    );
}
