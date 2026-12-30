package com.codeduckie.server_java;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/enrollments")
@CrossOrigin(origins = {"http://127.0.0.1:5501", "http://localhost:5501"})
public class EnrollmentController {

    private final EnrollmentRepository enrollmentRepo;
    private final TutorialRepository tutorialRepo;
    private final JwtService jwtService;

    public EnrollmentController(EnrollmentRepository enrollmentRepo,
                                TutorialRepository tutorialRepo,
                                JwtService jwtService) {
        this.enrollmentRepo = enrollmentRepo;
        this.tutorialRepo = tutorialRepo;
        this.jwtService = jwtService;
    }

    @PostMapping("/purchase")
    public ResponseEntity<?> purchase(
            @RequestHeader(value = "Authorization", required = false) String authHeader,
            @RequestBody Map<String, String> body) {
        if (!jwtService.isTokenValid(authHeader)) {
            return ResponseEntity.status(401).body(Map.of("error", "Please log in to purchase a course."));
        }

        String userEmail = body.get("userEmail");
        String tutorialId = body.get("tutorialId");

        if (userEmail == null || tutorialId == null) {
            return ResponseEntity.badRequest().body(Map.of("error", "userEmail and tutorialId are required."));
        }

        if (enrollmentRepo.findByUserEmailAndTutorialId(userEmail, tutorialId).isPresent()) {
            return ResponseEntity.ok(Map.of("message", "Already enrolled!"));
        }

        Tutorial tut = tutorialRepo.findById(tutorialId)
                .orElseThrow(() -> new RuntimeException("Course not found: " + tutorialId));

        Enrollment enrollment = new Enrollment();
        enrollment.setUserEmail(userEmail);
        enrollment.setTutorialId(tut.getId());
        enrollment.setTutorialTitle(tut.getTitle());
        enrollment.setAmountPaid(tut.getPrice());
        enrollment.setPaymentStatus("PAID");

        return ResponseEntity.ok(enrollmentRepo.save(enrollment));
    }

    @GetMapping("/my")
    public ResponseEntity<?> myEnrollments(
            @RequestHeader(value = "Authorization", required = false) String authHeader,
            @RequestParam String email) {
        if (!jwtService.isTokenValid(authHeader)) {
            return ResponseEntity.status(401).body(Map.of("error", "Unauthorized"));
        }
        return ResponseEntity.ok(enrollmentRepo.findByUserEmail(email));
    }

    @GetMapping
    public List<Enrollment> getAll() {
        return enrollmentRepo.findAll();
    }
}