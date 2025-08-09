package com.travelmate.service;

import com.sendgrid.*;
import com.sendgrid.helpers.mail.Mail;
import com.sendgrid.helpers.mail.objects.Content;
import com.sendgrid.helpers.mail.objects.Email;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.io.IOException;

@Service
public class EmailService {

    private static final Logger logger = LoggerFactory.getLogger(EmailService.class);

    @Value("${sendgrid.api.key}")
    private String sendGridApiKey;

    @Value("${sendgrid.from.email}")
    private String fromEmail;

    public void sendPasswordResetEmail(String toEmail, String resetLink) {
        Email from = new Email(fromEmail);
        String subject = "Your TravelMate Password Reset Link";
        Email to = new Email(toEmail);

        String htmlContent = "<p>Hello,</p>"
                + "<p>You have requested to reset your password for your TravelMate account.</p>"
                + "<p>Click the link below to reset your password:</p>"
                + "<p><a href=\"" + resetLink + "\">Reset Password</a></p>"
                + "<br>"
                + "<p>If you did not request a password reset, please ignore this email.</p>";

        Content content = new Content("text/html", htmlContent);
        Mail mail = new Mail(from, subject, to, content);

        SendGrid sg = new SendGrid(sendGridApiKey);
        Request request = new Request();

        try {
            request.setMethod(Method.POST);
            request.setEndpoint("mail/send");
            request.setBody(mail.build());
            Response response = sg.api(request);
            logger.info("Password reset email sent to {}. Status Code: {}", toEmail, response.getStatusCode());
        } catch (IOException ex) {
            logger.error("Error sending password reset email to {}", toEmail, ex);
        }
    }
}
