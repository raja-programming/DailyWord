package com.dailyword.controller;
import com.dailyword.service.ReadingService; import org.springframework.http.*; import org.springframework.web.bind.annotation.*; import java.time.*; import java.time.format.DateTimeParseException; import java.util.Map;
@RestController @RequestMapping("/api/readings") public class ReadingController {private final ReadingService service; public ReadingController(ReadingService s){service=s;}
 @GetMapping("/today") public ResponseEntity<?> today(){return get(LocalDate.now(ZoneId.of("Asia/Kolkata")));}
 @GetMapping("/{date}") public ResponseEntity<?> get(@PathVariable String date){try{return get(LocalDate.parse(date));}catch(DateTimeParseException e){return ResponseEntity.badRequest().body(Map.of("message","Use ISO date YYYY-MM-DD"));}}
 private ResponseEntity<?> get(LocalDate d){return service.byDate(d).<ResponseEntity<?>>map(ResponseEntity::ok).orElseGet(()->ResponseEntity.notFound().build());}
 @GetMapping("/archive/{year}") public ResponseEntity<?> archive(@PathVariable int year){if(year<2020||year>2100)return ResponseEntity.badRequest().body(Map.of("message","Invalid year"));return ResponseEntity.ok(service.archive(year));}}
