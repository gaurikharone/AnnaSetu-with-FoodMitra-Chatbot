package com.annasetu.util;

import javax.mail.Authenticator;
import javax.mail.Message;
import javax.mail.MessagingException;
import javax.mail.PasswordAuthentication;
import javax.mail.Session;
import javax.mail.Transport;
import javax.mail.internet.InternetAddress;
import javax.mail.internet.MimeMessage;
import java.io.InputStream;
import java.util.Properties;

public final class MailUtil {
    private static final Properties CONFIG = loadConfig();
    private static final String HOST = CONFIG.getProperty("smtp.host", "").trim();
    private static final String PORT = CONFIG.getProperty("smtp.port", "587").trim();
    private static final String USER = CONFIG.getProperty("smtp.user", "").trim();
    private static final String PASSWORD = CONFIG.getProperty("smtp.password", "").trim();
    private static final String FROM = CONFIG.getProperty("smtp.from", USER).trim().isEmpty() ? "no-reply@localhost" : CONFIG.getProperty("smtp.from", USER).trim();
    private static final boolean USE_AUTH = !USER.isEmpty() && !PASSWORD.isEmpty();

    private MailUtil() {
    }

    private static Properties loadConfig() {
        Properties p = new Properties();
        try (InputStream in = MailUtil.class.getClassLoader().getResourceAsStream("db.properties")) {
            if (in != null) {
                p.load(in);
            }
        } catch (Exception ignored) {
        }
        return p;
    }

    public static void sendEmail(String to, String subject, String body) throws MessagingException {
        System.out.println("[EMAIL] Starting email send to: " + to);
        System.out.println("[EMAIL] SMTP Host: " + HOST + ", Port: " + PORT);
        System.out.println("[EMAIL] SMTP User: " + USER);
        System.out.println("[EMAIL] SMTP From: " + FROM);
        System.out.println("[EMAIL] Use Auth: " + USE_AUTH);
        
        if (HOST.isEmpty()) {
            throw new MessagingException("SMTP host is not configured. Set smtp.host in db.properties.");
        }
        
        Properties props = new Properties();
        props.put("mail.smtp.host", HOST);
        props.put("mail.smtp.port", PORT);
        props.put("mail.smtp.auth", String.valueOf(USE_AUTH));
        props.put("mail.smtp.starttls.enable", "true");
        props.put("mail.smtp.ssl.trust", HOST);
        props.put("mail.smtp.ssl.protocols", "TLSv1.2");
        props.put("mail.debug", "true");

        Session session = USE_AUTH
            ? Session.getInstance(props, new Authenticator() {
                @Override
                protected PasswordAuthentication getPasswordAuthentication() {
                    System.out.println("[EMAIL] Authenticating with username: " + USER);
                    return new PasswordAuthentication(USER, PASSWORD);
                }
            })
            : Session.getInstance(props);

        try {
            MimeMessage message = new MimeMessage(session);
            String fromAddress = FROM.isEmpty() ? USER : FROM;
            System.out.println("[EMAIL] Setting From: " + fromAddress);
            message.setFrom(new InternetAddress(fromAddress));
            message.setRecipient(Message.RecipientType.TO, new InternetAddress(to));
            message.setSubject(subject);
            message.setText(body);

            System.out.println("[EMAIL] Sending message...");
            Transport.send(message);
            System.out.println("[EMAIL] Email sent successfully to " + to);
        } catch (MessagingException e) {
            System.err.println("[EMAIL] Failed to send email: " + e.getMessage());
            System.err.println("[EMAIL] Error cause: " + (e.getCause() != null ? e.getCause().getMessage() : "none"));
            throw e;
        }
    }
}
