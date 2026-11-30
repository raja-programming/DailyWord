package com.dailyword.controller;
import org.springframework.http.*; import org.springframework.web.bind.annotation.*; import java.util.Map;
@RestController @RequestMapping("/api/verse") public class VerseController { @GetMapping("/today") public ResponseEntity<?> today(){return ResponseEntity.status(HttpStatus.NOT_IMPLEMENTED).body(Map.of("message","An authorized Tamil Bible verse provider has not been configured."));}}
