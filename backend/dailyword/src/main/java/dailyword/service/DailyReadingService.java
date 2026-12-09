package dailyword.service;

import dailyword.entity.DailyReading;
import dailyword.repository.DailyReadingRepository;
import org.springframework.stereotype.Service;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Service
public class DailyReadingService {

    private final DailyReadingRepository repository;

    public DailyReadingService(DailyReadingRepository repository) {
        this.repository = repository;
    }

    public Optional<DailyReading> getReading(LocalDate date) {
        return repository.findByReadingDate(date);
    }

    public List<DailyReading> getArchive(int year) {
        return repository.findAllByReadingDateBetweenOrderByReadingDateDesc(
            LocalDate.of(year, 1, 1),
            LocalDate.of(year, 12, 31)
        );
    }
}
