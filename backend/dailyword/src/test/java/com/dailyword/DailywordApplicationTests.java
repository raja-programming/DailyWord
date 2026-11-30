package com.dailyword;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class DailywordApplicationTests {

	@Autowired
	private MockMvc mockMvc;

	@Test
	void contextLoads() {
	}

	@Test
	void healthEndpointIsAvailable() throws Exception {
		mockMvc.perform(get("/actuator/health"))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.status").value("UP"));
	}

	@Test
	void missingReadingReturnsNotFoundWithoutInventingContent() throws Exception {
		mockMvc.perform(get("/api/readings/2026-11-27"))
				.andExpect(status().isNotFound());
	}

	@Test
	void invalidDateReturnsBadRequest() throws Exception {
		mockMvc.perform(get("/api/readings/not-a-date"))
				.andExpect(status().isBadRequest());
	}

	@Test
	void archiveReturnsAnEmptyListWhenNoAuthorizedDataExists() throws Exception {
		mockMvc.perform(get("/api/readings/archive/2026"))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$").isArray());
	}

	@Test
	void verseEndpointReportsThatNoAuthorizedProviderIsConfigured() throws Exception {
		mockMvc.perform(get("/api/verse/today"))
				.andExpect(status().isNotImplemented());
	}

}
