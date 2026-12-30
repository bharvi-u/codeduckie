package com.codeduckie.server_java;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/tutorials")
@CrossOrigin(origins = {"http://127.0.0.1:5501", "http://localhost:5501"})
public class TutorialController {

    private final TutorialRepository repo;
    private final JwtService jwtService;

    public TutorialController(TutorialRepository repo, JwtService jwtService) {
        this.repo = repo;
        this.jwtService = jwtService;
    }

    @GetMapping
    public List<Tutorial> getAll() {
        return repo.findAll();
    }

    @PostMapping
    public ResponseEntity<?> create(
            @RequestHeader(value = "Authorization", required = false) String authHeader,
            @RequestBody Tutorial tutorial) {
        if (!jwtService.isTokenValid(authHeader)) {
            return ResponseEntity.status(401).body(Map.of("error", "Unauthorized: Please log in first."));
        }
        return ResponseEntity.ok(repo.save(tutorial));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> update(
            @RequestHeader(value = "Authorization", required = false) String authHeader,
            @PathVariable String id,
            @RequestBody Tutorial updated) {
        if (!jwtService.isTokenValid(authHeader)) {
            return ResponseEntity.status(401).body(Map.of("error", "Unauthorized: Please log in first."));
        }
        Tutorial existing = repo.findById(id)
                .orElseThrow(() -> new RuntimeException("Tutorial not found: " + id));
        existing.setTitle(updated.getTitle());
        existing.setCategory(updated.getCategory());
        existing.setDescription(updated.getDescription());
        existing.setPrice(updated.getPrice());
        existing.setLevel(updated.getLevel());
        existing.setInstructor(updated.getInstructor());
        existing.setDiscountPrice(updated.getDiscountPrice());
        existing.setStatus(updated.getStatus());
        return ResponseEntity.ok(repo.save(existing));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(
            @RequestHeader(value = "Authorization", required = false) String authHeader,
            @PathVariable String id) {
        if (!jwtService.isTokenValid(authHeader)) {
            return ResponseEntity.status(401).body(Map.of("error", "Unauthorized: Please log in first."));
        }
        repo.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "Deleted successfully"));
    }
}