package com.codeduckie.server_java;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.Instant;

@Document(collection = "enrollments")
public class Enrollment {

    @Id
    private String id;
    private String userId;
    private String userEmail;
    private String tutorialId;
    private String tutorialTitle;
    private double amountPaid;
    private String paymentStatus = "PAID";
    private Instant purchasedAt = Instant.now();

    public Enrollment() {}

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }

    public String getUserEmail() { return userEmail; }
    public void setUserEmail(String userEmail) { this.userEmail = userEmail; }

    public String getTutorialId() { return tutorialId; }
    public void setTutorialId(String tutorialId) { this.tutorialId = tutorialId; }

    public String getTutorialTitle() { return tutorialTitle; }
    public void setTutorialTitle(String tutorialTitle) { this.tutorialTitle = tutorialTitle; }

    public double getAmountPaid() { return amountPaid; }
    public void setAmountPaid(double amountPaid) { this.amountPaid = amountPaid; }

    public String getPaymentStatus() { return paymentStatus; }
    public void setPaymentStatus(String paymentStatus) { this.paymentStatus = paymentStatus; }

    public Instant getPurchasedAt() { return purchasedAt; }
    public void setPurchasedAt(Instant purchasedAt) { this.purchasedAt = purchasedAt; }
}