package com.coderev.service;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    @Autowired
    private JavaMailSender mailSender;

    public void sendWelcomeEmail(String toEmail, String name) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setTo(toEmail);
            helper.setSubject("Welcome to CodeReview AI!");

            String htmlContent = "<div style=\"font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #0A0B1E; color: #FFFFFF; border-radius: 12px;\">"
                    + "<div style=\"text-align: center; margin-bottom: 30px;\">"
                    + "<h1 style=\"color: #818CF8; margin: 0;\">✨ CodeReview AI</h1>"
                    + "</div>"
                    + "<div style=\"background-color: rgba(255, 255, 255, 0.05); padding: 30px; border-radius: 8px; border: 1px solid rgba(255,255,255,0.1);\">"
                    + "<h2 style=\"margin-top: 0;\">Welcome, " + name + "!</h2>"
                    + "<p style=\"line-height: 1.6; color: #D1D5DB;\">"
                    + "We're thrilled to have you join developers building cleaner and safer applications."
                    + "</p>"
                    + "<p style=\"line-height: 1.6; color: #D1D5DB;\">"
                    + "With CodeReview AI, you can leverage advanced artificial intelligence to instantly analyze your code for bugs, security vulnerabilities, and performance issues."
                    + "</p>"
                    + "<div style=\"text-align: center; margin-top: 30px;\">"
                    + "<a href=\"http://localhost:5173/review\" style=\"background-color: #6366F1; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;\">Start First Review</a>"
                    + "</div>"
                    + "</div>"
                    + "<div style=\"text-align: center; margin-top: 20px; color: #6B7280; font-size: 12px;\">"
                    + "&copy; 2026 CodeReview AI. All rights reserved."
                    + "</div>"
                    + "</div>";

            helper.setText(htmlContent, true);

            mailSender.send(message);
        } catch (MessagingException e) {
            System.err.println("Failed to send welcome email to: " + toEmail);
            e.printStackTrace();
        }
    }
}
