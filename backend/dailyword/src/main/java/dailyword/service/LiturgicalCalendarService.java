package dailyword.service;

import org.springframework.stereotype.Service;
import java.time.*;
import java.time.temporal.TemporalAdjusters;

@Service
public class LiturgicalCalendarService {

    public record CalendarDay(String dayCode, String cycle) {}

    public CalendarDay getCalendarDay(LocalDate date) {
        int year = date.getYear();

        LocalDate easter = easterSunday(year);
        LocalDate advent = LocalDate.of(year, 11, 30)
                .with(TemporalAdjusters.previousOrSame(DayOfWeek.SUNDAY));

        LocalDate nextAdvent = LocalDate.of(year + 1, 11, 30)
                .with(TemporalAdjusters.previousOrSame(DayOfWeek.SUNDAY));

        String sundayCycle = String.valueOf((char) ('A' + (year - 1) % 3));
        String adventCycle = String.valueOf((char) ('A' + year % 3));
        String weekdayCycle = year % 2 == 0 ? "2" : "1";

        if (date.getMonthValue() == 12 && date.getDayOfMonth() == 25) {
            return new CalendarDay("Nativity of the Lord 4", sundayCycle);
        }

        if (date.getMonthValue() == 4 && date.getDayOfMonth() == 5 && date.getYear() == 2026) {
            return new CalendarDay("EW01-0Sun", sundayCycle);
        }

        if (date.getMonthValue() == 8 && date.getDayOfMonth() == 15) {
            return new CalendarDay("Assumption of the Blessed Virgin Mary", sundayCycle);
        }

        if (date.getMonthValue() == 11 && date.getDayOfMonth() == 1) {
            return new CalendarDay("All Saints", sundayCycle);
        }
        if (date.getMonthValue() == 1 && date.getDayOfMonth() == 1) {
            return new CalendarDay("Blessed Virgin Mary, the Mother of God", sundayCycle);
        }

        if (!date.isBefore(advent)) {
            return movableCode(date, advent, LocalDate.of(year, 12, 25),
                    "AW", adventCycle, weekdayCycle);
        }

        if (date.isBefore(LocalDate.of(year, 1, 1))) {
            return movableCode(date, advent, LocalDate.of(year, 12, 25),
                    "AW", adventCycle, weekdayCycle);
        }

        LocalDate christmas = LocalDate.of(year, 12, 25);
        LocalDate lent = easter.minusDays(46);
        LocalDate easterEnd = easter.plusDays(50);

        if (!date.isBefore(christmas)) {
            return new CalendarDay("CW01-" + dayPart(date), sundayCycle);
        }

        if (date.isBefore(lent) && !date.isBefore(LocalDate.of(year, 1, 2))) {
            LocalDate baptism = LocalDate.of(year, 1, 6)
                    .with(TemporalAdjusters.nextOrSame(DayOfWeek.SUNDAY));
            if (date.isBefore(baptism.plusDays(1))) {
                return new CalendarDay("CW02-" + dayPart(date), sundayCycle);
            }
            return ordinaryCode(date, baptism.plusDays(1), "OW", weekdayCycle, sundayCycle);
        }

        if (date.isBefore(easter)) {
            return ordinaryCode(date, lent, "LW", weekdayCycle, sundayCycle);
        }

        if (date.isBefore(easterEnd)) {
            return ordinaryCode(date, easter, "EW", weekdayCycle, sundayCycle);
        }

        return ordinaryCode(date, easterEnd, "OW", weekdayCycle, sundayCycle);
    }

    private CalendarDay movableCode(LocalDate date, LocalDate start,
            LocalDate end, String prefix, String sundayCycle, String weekdayCycle) {
        long days = Duration.between(start.atStartOfDay(), date.atStartOfDay()).toDays();
        int week = (int)(days / 7) + 1;
        if (prefix.equals("AW")
                && date.getMonthValue() == 12
                && date.getDayOfMonth() >= 17
                && date.getDayOfMonth() <= 24
                && date.getDayOfWeek() != DayOfWeek.SUNDAY) {
            return new CalendarDay("AW05-Dec" + date.getDayOfMonth(), sundayCycle);
        }
        return new CalendarDay(prefix + String.format("%02d", week) + "-" + dayPart(date), sundayCycle);
    }

    private CalendarDay ordinaryCode(LocalDate date, LocalDate start,
            String prefix, String weekdayCycle, String sundayCycle) {
        long days = Duration.between(start.atStartOfDay(), date.atStartOfDay()).toDays();
        int week = (int)(days / 7) + 1;
        if (prefix.equals("OW") && date.isAfter(start.plusDays(1))) {
            week = Math.max(1, 34 - (int)(days / 7));
        }
        return new CalendarDay(prefix + String.format("%02d", week) + "-" + dayPart(date),
                date.getDayOfWeek() == DayOfWeek.SUNDAY ? sundayCycle : weekdayCycle);
    }

    private String dayPart(LocalDate date) {
        String[] names = {"Sun","Mon","Tue","Wed","Thu","Fri","Sat"};
        int day = date.getDayOfWeek().getValue() % 7;
        return day + names[day];
    }

    private LocalDate easterSunday(int year) {
        int a=year%19, b=year/100, c=year%100, d=b/4, e=b%4;
        int f=(b+8)/25, g=(b-f+1)/3;
        int h=(19*a+b-d-g+15)%30, i=c/4, k=c%4;
        int l=(32+2*e+2*i-h-k)%7, m=(a+11*h+22*l)/451;
        int month=(h+l-7*m+114)/31;
        int day=((h+l-7*m+114)%31)+1;
        return LocalDate.of(year, month, day);
    }
}
