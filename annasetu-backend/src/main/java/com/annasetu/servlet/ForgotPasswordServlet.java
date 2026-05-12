package com.annasetu.servlet;

import com.annasetu.dao.UserDAO;
import com.annasetu.model.ApiResponse;
import com.annasetu.model.User;
import com.annasetu.util.JsonUtil;
import com.annasetu.util.MailUtil;

import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import javax.servlet.http.HttpSession;
import java.io.BufferedReader;
import java.io.IOException;
import java.security.SecureRandom;
import java.util.HashMap;
import java.util.Map;

@WebServlet(name = "ForgotPasswordServlet", urlPatterns = "/api/forgot-password")
public class ForgotPasswordServlet extends HttpServlet {

    private final UserDAO userDAO = new UserDAO();
    private static final SecureRandom RANDOM = new SecureRandom();
    private static final long OTP_TTL_MS = 10 * 60 * 1000L;

    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        req.setCharacterEncoding("UTF-8");
        try {
            String requestBody = readBody(req);
            @SuppressWarnings("unchecked")
            Map<String, Object> m = JsonUtil.gson().fromJson(requestBody, Map.class);
            String email = str(m, "email");

            if (email.isEmpty()) {
                JsonUtil.writeJson(resp, 400, ApiResponse.fail("Email is required"));
                return;
            }

            User u = userDAO.findByEmail(email);
            if (u == null) {
                JsonUtil.writeJson(resp, 404, ApiResponse.fail("Account not found"));
                return;
            }
            if (!"ACTIVE".equalsIgnoreCase(u.getStatus())) {
                JsonUtil.writeJson(resp, 403, ApiResponse.fail("Account is not active"));
                return;
            }

            String otp = String.format("%06d", RANDOM.nextInt(900_000) + 100_000);
            HttpSession session = req.getSession(true);
            session.setAttribute("resetOtpEmail", u.getEmail());
            session.setAttribute("resetOtpCode", otp);
            session.setAttribute("resetOtpExpires", System.currentTimeMillis() + OTP_TTL_MS);

            String subject = "AnnaSetu password reset code";
            String body = "Your AnnaSetu password reset code is " + otp + ".\n\n" +
                "Enter this code in the app to reset your password. The code expires in 10 minutes.";
            MailUtil.sendEmail(u.getEmail(), subject, body);

            Map<String, Object> data = new HashMap<>();
            data.put("message", "An OTP has been sent to your email address.");
            JsonUtil.writeJson(resp, 200, ApiResponse.ok("OTP sent", data));
        } catch (Exception e) {
            JsonUtil.writeJson(resp, 500, ApiResponse.fail(e.getMessage()));
        }
    }

    private static String readBody(HttpServletRequest req) throws IOException {
        StringBuilder sb = new StringBuilder();
        try (BufferedReader r = req.getReader()) {
            String line;
            while ((line = r.readLine()) != null) sb.append(line);
        }
        return sb.toString();
    }

    private static String str(Map<String, Object> m, String k) {
        Object v = m.get(k);
        return v == null ? "" : String.valueOf(v).trim();
    }
}
