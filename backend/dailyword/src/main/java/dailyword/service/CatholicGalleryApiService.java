
package dailyword.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import dailyword.dto.SourceReadingResponse;
import org.jsoup.Jsoup;
import org.jsoup.nodes.Document;
import org.jsoup.nodes.Element;
import org.jsoup.select.Elements;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.util.HtmlUtils;

import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.concurrent.ConcurrentHashMap;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
public class CatholicGalleryApiService {

    private static final String BASE_URL =
            "https://cdn1.catholicgallery.org/wp-content/uploads/widgets/rich-card/tamil/";

    private static final Duration CACHE_DURATION =
            Duration.ofHours(24);

    private static final Pattern DAY_PATTERN = Pattern.compile(
            "<div class=\"cg_dayDescription\">(.*?)</div>",
            Pattern.DOTALL
    );

    private static final Pattern LINK_PATTERN = Pattern.compile(
            "<a\\s+href=\"([^\"]+)\"",
            Pattern.CASE_INSENSITIVE
    );

    private static final Pattern READING_PATTERN = Pattern.compile(
            "<strong>(.*?)</strong>\\s*:\\s*([^<]+)",
            Pattern.DOTALL
    );

    private final RestClient restClient = RestClient.create();

    private final ObjectMapper objectMapper = new ObjectMapper();

    private final ConcurrentHashMap<YearMonth, CachedMonth> cache =
            new ConcurrentHashMap<>();

    public SourceReadingResponse getReading(LocalDate date) {

        try {
            YearMonth month = YearMonth.from(date);

            JsonNode monthlyData = getMonthlyData(month);
            JsonNode dayData = monthlyData.get(date.toString());

            if (dayData == null || dayData.isNull()) {
                throw new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Readings not available for " + date
                );
            }

            String heading = getText(dayData, "heading");
            String linkHtml = getText(dayData, "link");
            String readingsHtml = getText(dayData, "readings");

            String liturgicalDay = extract(
                    DAY_PATTERN,
                    readingsHtml
            );

            String sourceUrl = extractLink(linkHtml);

            String firstReading = null;
            String psalm = null;
            String preGospel = null;
            String gospel = null;

            Matcher matcher = READING_PATTERN.matcher(readingsHtml);

            while (matcher.find()) {
                String label = cleanHtml(matcher.group(1));
                String reference = cleanHtml(matcher.group(2));

                switch (label) {
                    case "முவா" -> firstReading = reference;
                    case "பபா" -> psalm = reference;
                    case "நமுவா" -> preGospel = reference;
                    case "நவா" -> gospel = reference;
                    default -> {
                    }
                }
            }

            if (sourceUrl == null || sourceUrl.isBlank()) {
                throw new IllegalStateException(
                        "Reading page URL not found"
                );
            }

            ReadingTexts texts = fetchReadingTexts(sourceUrl);

            return new SourceReadingResponse(
                    date,
                    liturgicalDay != null
                            ? liturgicalDay
                            : cleanHtml(heading),

                    firstReading,
                    psalm,
                    preGospel,
                    gospel,

                    texts.firstReading(),
                    texts.psalm(),
                    texts.preGospel(),
                    texts.gospel(),

                    "Catholic Gallery",
                    sourceUrl,
                    "Source content belongs to Catholic Gallery. "
                            + "Verify permission before republishing."
            );

        } catch (ResponseStatusException ex) {
            throw ex;
        } catch (Exception ex) {
            ex.printStackTrace();
            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "Unable to retrieve Catholic Gallery readings for "
                            + date + ": " + ex.getMessage(),
                    ex
            );
        }
    }

    private ReadingTexts fetchReadingTexts(String url)
            throws java.io.IOException {

        Document document = Jsoup.connect(url)
                .userAgent("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36")
                .timeout(20000)
                .get();

        if (document.text().toLowerCase().contains("just a moment")
                || document.select(
                        "form#challenge-form, #challenge-running"
                ).size() > 0) {
            throw new IllegalStateException(
                    "Catholic Gallery returned a Cloudflare challenge"
            );
        }

        Element first = document.selectFirst("#read1");
        Element psalm = document.selectFirst("#read2");
        Element preGospel = document.selectFirst("#read5");
        Element gospel = document.selectFirst("#read6");

        return new ReadingTexts(
                extractParagraphs(first, ".readingTxt"),
                extractPsalm(psalm),
                extractParagraphs(preGospel, ".alleluiaTxt"),
                extractParagraphs(gospel, ".readingTxt")
        );
    }

    private String extractParagraphs(
            Element section,
            String selector
    ) {
        if (section == null) {
            return null;
        }

        Elements elements = section.select(selector);

        StringBuilder result = new StringBuilder();

        for (Element element : elements) {
            String text = element.text().trim();

            if (!text.isBlank()) {
                if (!result.isEmpty()) {
                    result.append("\n\n");
                }
                result.append(text);
            }
        }

        return result.isEmpty() ? null : result.toString();
    }

    private String extractPsalm(Element section) {

        if (section == null) {
            return null;
        }

        Element psalmText = section.selectFirst(".psalmText");

        if (psalmText == null) {
            return null;
        }

        Elements verses = psalmText.select(".psmvcont");

        StringBuilder result = new StringBuilder();

        for (Element verse : verses) {
            String text = verse.text().trim();

            if (!text.isBlank()) {
                if (!result.isEmpty()) {
                    result.append("\n\n");
                }
                result.append(text);
            }
        }

        return result.isEmpty() ? null : result.toString();
    }

    private JsonNode getMonthlyData(YearMonth month)
            throws Exception {

        CachedMonth cached = cache.get(month);

        if (cached != null &&
                Duration.between(
                        cached.fetchedAt(),
                        Instant.now()
                ).compareTo(CACHE_DURATION) < 0) {
            return cached.data();
        }

        String url = BASE_URL
                + month.getYear()
                + "/"
                + month.getYear()
                + "_"
                + String.format("%02d", month.getMonthValue())
                + ".json";

        byte[] responseBytes = restClient.get()
                .uri(url)
                .retrieve()
                .body(byte[].class);

        if (responseBytes == null || responseBytes.length == 0) {
            throw new IllegalStateException(
                    "Empty monthly JSON response"
            );
        }

        String json = new String(
                responseBytes,
                StandardCharsets.UTF_8
        );

        JsonNode data = objectMapper.readTree(
                json.getBytes(StandardCharsets.UTF_8)
        );

        cache.put(month, new CachedMonth(data, Instant.now()));

        return data;
    }

    private String getText(JsonNode node, String field) {
        JsonNode value = node.get(field);

        return value == null || value.isNull()
                ? ""
                : value.asText();
    }

    private String extract(Pattern pattern, String html) {
        Matcher matcher = pattern.matcher(html);

        return matcher.find()
                ? cleanHtml(matcher.group(1))
                : null;
    }

    private String extractLink(String html) {
        Matcher matcher = LINK_PATTERN.matcher(html);

        return matcher.find()
                ? matcher.group(1)
                : null;
    }

    private String cleanHtml(String value) {
        if (value == null) {
            return null;
        }

        String withoutTags = value.replaceAll("<[^>]*>", "");

        return HtmlUtils.htmlUnescape(withoutTags)
                .replace('\u00A0', ' ')
                .trim()
                .replaceAll("\\s+", " ");
    }

    private record ReadingTexts(
            String firstReading,
            String psalm,
            String preGospel,
            String gospel
    ) {
    }

    private record CachedMonth(
            JsonNode data,
            Instant fetchedAt
    ) {
    }
}
