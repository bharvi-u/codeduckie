package com.codeduckie.server_java;

import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;
import java.util.Optional;

public interface EnrollmentRepository extends MongoRepository<Enrollment, String> {
    List<Enrollment> findByUserEmail(String userEmail);
    Optional<Enrollment> findByUserEmailAndTutorialId(String userEmail, String tutorialId);
}