package com.codeduckie.server_java;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.util.List;

@Document(collection = "tutorials")
public class Tutorial {

    @Id
    private String mongoId;
    private String id; // slug: "java", "nodejs", "mongodb", etc.
    private String title;
    private String category;
    private String description;
    private String level = "Beginner";          // Beginner, Intermediate, Advanced, All levels
    private String instructor = "Admin";
    private double price = 0;                   // Regular price (₹)
    private Double discountPrice = null;        // Optional sale price (₹)
    private String status = "Active";           // Active, Draft, Archived
    private List<Chapter> chapters;

    public String getMongoId() { return mongoId; }
    public void setMongoId(String mongoId) { this.mongoId = mongoId; }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getLevel() { return level != null ? level : "Beginner"; }
    public void setLevel(String level) { this.level = level; }

    public String getInstructor() { return instructor != null ? instructor : "Admin"; }
    public void setInstructor(String instructor) { this.instructor = instructor; }

    public double getPrice() { return price; }
    public void setPrice(double price) { this.price = price; }

    public Double getDiscountPrice() { return discountPrice; }
    public void setDiscountPrice(Double discountPrice) { this.discountPrice = discountPrice; }

    public String getStatus() { return status != null ? status : "Active"; }
    public void setStatus(String status) { this.status = status; }

    public List<Chapter> getChapters() { return chapters; }
    public void setChapters(List<Chapter> chapters) { this.chapters = chapters; }

    public static class Chapter {
        private String title;
        private String content;
        private String code;

        public String getTitle() { return title; }
        public void setTitle(String title) { this.title = title; }

        public String getContent() { return content; }
        public void setContent(String content) { this.content = content; }

        public String getCode() { return code; }
        public void setCode(String code) { this.code = code; }
    }
}