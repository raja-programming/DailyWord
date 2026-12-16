package dailyword.service;

import dailyword.dto.SourceReadingResponse;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@Service
public class TamilLectionaryService {

    private final JdbcTemplate jdbc;

    public TamilLectionaryService(
            @Qualifier("lectionaryJdbcTemplate") JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public SourceReadingResponse getReading(
            LocalDate date, String dayCode, String cycle) {

        String sql = """
            SELECT
                l.type,
                l.ref,
                (
                    SELECT t.Content
                    FROM readings__text t
                    WHERE t.refKey = l.ref
                      AND (t.usedBy = ? OR (l.ref = 'CW01-Dec25-4' AND t.usedBy = 'Nativity of the Lord'))
                    LIMIT 1
                ) AS Content
            FROM readings__list l
            WHERE l.dayID IN (?, ?)
            ORDER BY l.type
            """;

        List<Map<String, Object>> rows = jdbc.queryForList(
                sql,
                dayCode,
                dayCode,
                dayCode + " " + cycle
        );

        StringBuilder firstRefs = new StringBuilder();
        StringBuilder firstTexts = new StringBuilder();

        String secondRef = null;
        String secondText = null;

        String psalmRef = null;
        String psalmText = null;

        String alleluiaRef = null;
        String alleluiaText = null;

        String gospelRef = null;
        String gospelText = null;

        for (Map<String, Object> row : rows) {

            double type =
                    ((Number) row.get("type")).doubleValue();

            String ref = (String) row.get("ref");
            String content = (String) row.get("Content");

            if (ref == null) {
                continue;
            }

            String text = content == null
                    ? null
                    : content.replace("\u00A7", "\n\n");

            if (type >= 1.0 && type < 2.0) {

                if (firstRefs.length() > 0) {
                    firstRefs.append(" / ");

                    if (text != null) {
                        firstTexts.append("\n\nÃ Â®â€¦Ã Â®Â²Ã Â¯ÂÃ Â®Â²Ã Â®Â¤Ã Â¯Â\n\n");
                    }
                }

                firstRefs.append(ref);

                if (text != null) {
                    firstTexts.append(text);
                }

            } else if (type >= 3.0 && type < 4.0) {

                if (secondRef == null) {
                    secondRef = ref;
                    secondText = text;
                } else {
                    secondRef += " / " + ref;
                    if (text != null) {
                        secondText = secondText == null ? text : secondText + "\n\n" + text;
                    }
                }

            } else if (type == 2.0) {

                if (psalmRef == null) {
                    psalmRef = ref;
                    psalmText = text;
                }

            } else if (type == 5.0) {

                if (alleluiaRef == null) {
                    alleluiaRef = ref;
                    alleluiaText = text;
                }

            } else if (type >= 6.0 && type < 7.0) {

                if (gospelRef == null) {
                    gospelRef = ref;
                    gospelText = text;
                }
            }
        }

        return new SourceReadingResponse(
                date,
                dayCode,
                getLiturgicalTitle(date, dayCode),

                firstRefs.length() == 0 ? null : firstRefs.toString(),
                secondRef,
                psalmRef,
                alleluiaRef,
                gospelRef,

                firstTexts.length() == 0 ? null : firstTexts.toString(),
                secondText,
                psalmText,
                alleluiaText,
                gospelText,

                "Tamil Catholic Lectionary Database",
                null,
                "Reading texts from the imported Tamil Lectionary database."
        );
    }

    private String getLiturgicalTitle(LocalDate date, String dayCode) {
        if ("EW01-0Sun".equals(dayCode)) return "Ã Â®â€ Ã Â®Â£Ã Â¯ÂÃ Â®Å¸Ã Â®ÂµÃ Â®Â°Ã Â®Â¿Ã Â®Â©Ã Â¯Â Ã Â®â€°Ã Â®Â¯Ã Â®Â¿Ã Â®Â°Ã Â¯ÂÃ Â®ÂªÃ Â¯ÂÃ Â®ÂªÃ Â¯Â Ã Â®ÂªÃ Â¯â€ Ã Â®Â°Ã Â¯ÂÃ Â®ÂµÃ Â®Â¿Ã Â®Â´Ã Â®Â¾";

        List<Map<String, Object>> indiaRows = jdbc.queryForList(
                "SELECT feast_ta, feast_type FROM generalcalendar__india WHERE feast_month = ? AND feast_date = ?",
                date.getMonthValue(),
                date.getDayOfMonth()
        );

        List<Map<String, Object>> generalRows = jdbc.queryForList(
                "SELECT feast_ta, feast_type FROM generalcalendar WHERE feast_month = ? AND feast_date = ?",
                date.getMonthValue(),
                date.getDayOfMonth()
        );

        for (Map<String, Object> row : indiaRows) {
            if ("Solemnity-PrincipalPartron-Place".equals(row.get("feast_type"))) {
                return (String) row.get("feast_ta");
            }
        }

        for (Map<String, Object> row : generalRows) {
            String type = (String) row.get("feast_type");
            if ("Solemnity".equals(type) || "Feast-Lord".equals(type)) {
                return (String) row.get("feast_ta");
            }
        }

        if (!indiaRows.isEmpty()) {
            return (String) indiaRows.get(0).get("feast_ta");
        }

        if (!generalRows.isEmpty()) {
            return (String) generalRows.get(0).get("feast_ta");
        }

        return getTamilLiturgicalDay(dayCode);
    }

    private String getTamilLiturgicalDay(String dayCode) {
        if (dayCode == null) return null;

        if (dayCode.startsWith("AW")) {
            String weekCode = dayCode.substring(2, 4);

            String week = switch (weekCode) {
                case "01" -> "முதல்";
                case "02" -> "இரண்டாம்";
                case "03" -> "மூன்றாம்";
                case "04" -> "நான்காம்";
                default -> null;
            };

            String weekday = null;

            if (dayCode.endsWith("Sun")) weekday = "ஞாயிற்றுக்கிழமை";
            else if (dayCode.endsWith("Mon")) weekday = "திங்கட்கிழமை";
            else if (dayCode.endsWith("Tue")) weekday = "செவ்வாய்க்கிழமை";
            else if (dayCode.endsWith("Wed")) weekday = "புதன்கிழமை";
            else if (dayCode.endsWith("Thu")) weekday = "வியாழக்கிழமை";
            else if (dayCode.endsWith("Fri")) weekday = "வெள்ளிக்கிழமை";
            else if (dayCode.endsWith("Sat")) weekday = "சனிக்கிழமை";

            if (week != null && weekday != null) {
                return "திருவருகைக் காலம் " + week + " வாரம் – " + weekday;
            }
        }

        return dayCode;
    }
}
