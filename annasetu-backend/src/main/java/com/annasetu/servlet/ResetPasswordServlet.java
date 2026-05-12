package com.annasetu.servlet;

import com.annasetu.dao.UserDAO;
import com.annasetu.model.ApiResponse;
import com.annasetu.model.User;
import com.annasetu.util.JsonUtil;
import com.annasetu.util.PasswordUtil;

import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import javax.servlet.http.HttpSession;
import java.io.BufferedReader;
import java.io.IOException;
import java.util.Map;

@WebServlet(name = "ResetPasswordServlet", urlPatterns = "/api/reset-password")
public class ResetPasswordServlet extends HttpServlet {

    private final UserDAO userDAO = new UserDAO();

    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        req.setCharacterEncoding("UTF-8");
        try {
            String body = readBody(req);
            @SuppressWarnings("unchecked")
            Map<String, Object> m = JsonUtil.gson().fromJson(body, Map.class);
            String email = str(m, "email");
            String otp = str(m, "otp");
            String password = str(m, "password");

            if (email.isEmpty() || otp.isEmpty() || password.isEmpty()) {
                JsonUtil.writeJson(resp, 400, ApiResponse.fail("Email, OTP and new password are required"));
                return;
            }
            if (password.length() < 6) {
                JsonUtil.writeJson(resp, 400, ApiResponse.fail("Password must be at least 6 characters"));
                return;
            }

            HttpSession session = req.getSession(false);
            if (session == null) {
                JsonUtil.writeJson(resp, 400, ApiResponse.fail("OTP session expired. Request a new code."));
                return;
            }

            String savedEmail = (String) session.getAttribute("resetOtpEmail");
            String savedOtp = (String) session.getAttribute("resetOtpCode");
            Object expiresVal = session.getAttribute("resetOtpExpires");
            long expires = expiresVal instanceof Number ? ((Number) expiresVal).longValue() : 0L;

            if (!email.equalsIgnoreCase(savedEmail) || !otp.equals(savedOtp) || System.currentTimeMillis() > expires) {
                JsonUtil.writeJson(resp, 400, ApiResponse.fail("OTP is invalid or expired"));
                return;
            }

            User user = userDAO.findByEmail(email);
            if (user == null) {
                JsonUtil.writeJson(resp, 404, ApiResponse.fail("Account not found"));
                return;
            }
            if (!"ACTIVE".equalsIgnoreCase(user.getStatus())) {
                JsonUtil.writeJson(resp, 403, ApiResponse.fail("Account is not active"));
                return;
            }

            userDAO.updatePassword(user.getId(), PasswordUtil.hash(password));
            session.removeAttribute("resetOtpEmail");
            session.removeAttribute("resetOtpCode");
            session.removeAttribute("resetOtpExpires");

            JsonUtil.writeJson(resp, 200, ApiResponse.ok("Password updated", null));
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
