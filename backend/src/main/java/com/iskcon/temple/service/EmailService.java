package com.iskcon.temple.service;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Service
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String fromEmail;

    public EmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    public void sendDonationReceipt(String toEmail, String donorName, BigDecimal amount, String transactionId, String tag, String donationMessage) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setFrom(fromEmail);
            helper.setTo(toEmail);
            helper.setSubject("Donation Receipt & Divine Blessings - ISKCON Temple");

            String htmlContent = generateReceiptTemplate(donorName, amount, transactionId, tag, donationMessage);
            helper.setText(htmlContent, true);

            mailSender.send(message);
        } catch (MessagingException e) {
            System.err.println("Failed to send donation receipt email: " + e.getMessage());
        }
    }

    @Async
    public void broadcastEventNotification(List<String> emails, String eventTitle, String eventDescription, String eventDate, String eventTime) {
        for (String email : emails) {
            sendEventNotification(email, eventTitle, eventDescription, eventDate, eventTime);
        }
    }

    private void sendEventNotification(String toEmail, String eventTitle, String eventDescription, String eventDate, String eventTime) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

            helper.setFrom(fromEmail);
            helper.setTo(toEmail);
            helper.setSubject("New Event: " + eventTitle + " - ISKCON Temple");

            String htmlContent = generateEventTemplate(eventTitle, eventDescription, eventDate, eventTime);
            helper.setText(htmlContent, true);

            mailSender.send(message);
        } catch (MessagingException e) {
            System.err.println("Failed to send event notification email to " + toEmail + ": " + e.getMessage());
        }
    }

    private String generateEventTemplate(String title, String description, String date, String time) {
        return "<html>" +
               "<body style='font-family: Arial, sans-serif; background-color: #f7f7f7; padding: 20px;'>" +
               "  <div style='max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 10px; overflow: hidden; box-shadow: 0 4px 10px rgba(0,0,0,0.1);'>" +
               "    <div style='background: linear-gradient(135deg, #1a4b84, #e85d04); color: #ffffff; padding: 30px; text-align: center;'>" +
               "      <h1 style='margin: 0; font-size: 24px;'>Hare Krishna!</h1>" +
               "      <p style='margin-top: 10px; font-size: 16px;'>You Are Invited to a Special Event</p>" +
               "    </div>" +
               "    <div style='padding: 30px; color: #333333;'>" +
               "      <p>Dear Devotee,</p>" +
               "      <p>We are delighted to announce a new event at ISKCON Temple. Your presence would bring great joy to the community!</p>" +
               "      <div style='background-color: #fff9e6; border-left: 4px solid #1a4b84; border-radius: 8px; padding: 20px; margin: 20px 0;'>" +
               "        <h2 style='color: #1a4b84; margin-top: 0; font-size: 20px;'>" + title + "</h2>" +
               "        <p style='margin: 10px 0; color: #555555;'>" + description + "</p>" +
               "        <hr style='border: none; border-top: 1px solid #e0e0e0; margin: 15px 0;' />" +
               "        <p style='margin: 5px 0;'><strong>Date:</strong> " + date + "</p>" +
               "        <p style='margin: 5px 0;'><strong>Time:</strong> " + time + "</p>" +
               "      </div>" +
               "      <div style='text-align: center; margin: 30px 0;'>" +
               "        <a href='http://localhost:5173/events' style='display: inline-block; background-color: #1a4b84; color: #ffffff; text-decoration: none; padding: 14px 32px; border-radius: 8px; font-size: 16px; font-weight: bold;'>Register Now</a>" +
               "      </div>" +
               "      <p style='color: #777777; font-size: 14px;'>If you wish to attend, please register through our portal. We look forward to seeing you!</p>" +
               "      <p style='margin-top: 30px;'>Hari Bol!<br><strong>ISKCON Temple Management Team</strong></p>" +
               "    </div>" +
               "    <div style='background-color: #f0f0f0; color: #777777; padding: 15px; text-align: center; font-size: 12px;'>" +
               "      <p>This is an automated notification from ISKCON Temple. Please do not reply to this email.</p>" +
               "    </div>" +
               "  </div>" +
               "</body>" +
               "</html>";
    }

    private String generateReceiptTemplate(String donorName, BigDecimal amount, String transactionId, String tag, String donationMessage) {
        String date = LocalDateTime.now().format(DateTimeFormatter.ofPattern("MMM dd, yyyy HH:mm:ss"));
        
        String messageRow = (donationMessage != null && !donationMessage.isEmpty()) 
            ? "        <p style='margin: 5px 0;'><strong>Message:</strong> " + donationMessage + "</p>" 
            : "";
        
        return "<html>" +
               "<body style='font-family: Arial, sans-serif; background-color: #f7f7f7; padding: 20px;'>" +
               "  <div style='max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 10px; overflow: hidden; box-shadow: 0 4px 10px rgba(0,0,0,0.1);'>" +
               "    <div style='background-color: #1a4b84; color: #ffffff; padding: 30px; text-align: center;'>" +
               "      <h1 style='margin: 0; font-size: 24px;'>Hare Krishna!</h1>" +
               "      <p style='margin-top: 10px; font-size: 16px;'>Your Devotion Nourishes the Temple</p>" +
               "    </div>" +
               "    <div style='padding: 30px; color: #333333;'>" +
               "      <p>Dearest " + donorName + ",</p>" +
               "      <p>Thank you for your generous contribution to the ISKCON Temple. Your support helps us in our mission to serve the community and spread spiritual wisdom.</p>" +
               "      <div style='background-color: #fff9e6; border: 1px solid #fce311; border-radius: 8px; padding: 20px; margin: 20px 0;'>" +
               "        <h2 style='color: #1a4b84; margin-top: 0; font-size: 18px;'>Donation Summary</h2>" +
               "        <p style='margin: 5px 0;'><strong>Amount:</strong> Rs. " + amount.toPlainString() + "</p>" +
               "        <p style='margin: 5px 0;'><strong>Purpose:</strong> " + (tag != null ? tag : "General Donation") + "</p>" +
               messageRow +
               "        <p style='margin: 5px 0;'><strong>Transaction ID:</strong> " + transactionId + "</p>" +
               "        <p style='margin: 5px 0;'><strong>Date:</strong> " + date + "</p>" +
               "      </div>" +
               "      <p>This contribution is officially confirmed and recorded in our system. May the Lord shower you and your family with divine grace and peace.</p>" +
               "      <p style='margin-top: 30px;'>Best Regards,<br><strong>ISKCON Temple Management Team</strong></p>" +
               "    </div>" +
               "    <div style='background-color: #f0f0f0; color: #777777; padding: 15px; text-align: center; font-size: 12px;'>" +
               "      <p>This is an automated receipt for your records. Please do not reply to this email.</p>" +
               "    </div>" +
               "  </div>" +
               "</body>" +
               "</html>";
    }
}
