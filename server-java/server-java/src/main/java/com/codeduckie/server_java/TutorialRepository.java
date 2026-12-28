package com.codeduckie.server_java;

import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.Optional;

public interface TutorialRepository extends MongoRepository<Tutorial, String> {
    Optional<Tutorial> findById(String id);
    void deleteById(String id);
}