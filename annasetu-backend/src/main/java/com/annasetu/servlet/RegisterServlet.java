package com.annasetu.servlet;

import com.annasetu.dao.UserDAO;
import com.annasetu.model.ApiResponse;
import com.annasetu.model.User;
import com.annasetu.util.JsonUtil;
import com.annasetu.util.PasswordUtil;

import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.BufferedReader;
import java.io.IOException;
import java.util.Map;
import java.util.regex.Pattern;

@WebServlet(name = "RegisterServlet", urlPatterns = "/api/register")
public class RegisterServlet extends HttpServlet {

    private final UserDAO userDAO = new UserDAO();

    // Validation regex patterns
    private static final Pattern EMAIL_PATTERN = Pattern.compile("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$");
    private static final Pattern PHONE_PATTERN = Pattern.compile("^[0-9]{10}$");
    private static final Pattern UPPERCASE_PATTERN = Pattern.compile("[A-Z]");
    private static final Pattern DIGIT_PATTERN = Pattern.compile("[0-9]");
    private static final Pattern SPECIAL_CHAR_PATTERN = Pattern.compile("[!@#$%^&*()_+\\-=\\[\\]{};':\"\\\\|,.<>\\/?]");

    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        req.setCharacterEncoding("UTF-8");
        String body = readBody(req);
        try {
            @SuppressWarnings("unchecked")
            Map<String, Object> m = JsonUtil.gson().fromJson(body, Map.class);
            String name = str(m, "name");
            String email = str(m, "email");
            String password = str(m, "password");
            String confirm = str(m, "confirmPassword");
            String phone = str(m, "phone");
            String role = normalizeRole(str(m, "role"));
            String donorSubtype = str(m, "donorSubtype");

            // Validate Full Name
            String nameError = validateFullName(name);
            if (!nameError.isEmpty()) {
                JsonUtil.writeJson(resp, 400, ApiResponse.fail(nameError));
                return;
            }

            // Validate Email
            String emailError = validateEmail(email);
            if (!emailError.isEmpty()) {
                JsonUtil.writeJson(resp, 400, ApiResponse.fail(emailError));
                return;
            }

            // Validate Password
            String passwordError = validatePassword(password);
            if (!passwordError.isEmpty()) {
                JsonUtil.writeJson(resp, 400, ApiResponse.fail(passwordError));
                return;
            }

            // Validate Confirm Password
            if (!password.equals(confirm)) {
                JsonUtil.writeJson(resp, 400, ApiResponse.fail("Passwords do not match"));
                return;
            }

            // Validate Phone
            String phoneError = validatePhone(phone);
            if (!phoneError.isEmpty()) {
                JsonUtil.writeJson(resp, 400, ApiResponse.fail(phoneError));
                return;
            }

            // Validate Role
            if (!"DONOR".equals(role) && !"NGO".equals(role)) {
                JsonUtil.writeJson(resp, 400, ApiResponse.fail("Role must be DONOR or NGO"));
                return;
            }

            // Validate Donor Subtype
            if ("DONOR".equals(role) && (donorSubtype == null || donorSubtype.isBlank())) {
                JsonUtil.writeJson(resp, 400, ApiResponse.fail("Donor subtype is required for donors"));
                return;
            }

            // Check if email already registered
            if (userDAO.findByEmail(email) != null) {
                JsonUtil.writeJson(resp, 409, ApiResponse.fail("Email already registered. Please use a different email or login."));
                return;
            }

            User u = new User();
            u.setName(name);
            u.setEmail(email);
            u.setPassword(PasswordUtil.hash(password));
            u.setPhone(phone);
            u.setRole(role);
            u.setDonorSubtype("DONOR".equals(role) ? donorSubtype : null);
            u.setStatus("ACTIVE");
            userDAO.insert(u);

            JsonUtil.writeJson(resp, 201, ApiResponse.ok("Registered successfully", null));
        } catch (Exception e) {
            JsonUtil.writeJson(resp, 500, ApiResponse.fail("Server error: " + e.getMessage()));
        }
    }

    private static String validateFullName(String name) {
        if (name == null || name.trim().isEmpty()) {
            return "Full name is required";
        }
        String[] parts = name.trim().split("\\s+");
        if (parts.length < 2) {
            return "Full name must contain at least first name and last name";
        }
        return "";
    }

    private static String validateEmail(String email) {
        if (email == null || email.trim().isEmpty()) {
            return "Email is required";
        }
        if (!EMAIL_PATTERN.matcher(email).matches()) {
            return "Email must be in valid format (example@domain.com)";
        }
        return "";
    }

    private static String validatePassword(String password) {
        if (password == null || password.isEmpty()) {
            return "Password is required";
        }
        if (password.length() < 6) {
            return "Password must be at least 6 characters";
        }
        if (!UPPERCASE_PATTERN.matcher(password).find()) {
            return "Password must contain at least one uppercase letter";
        }
        if (!DIGIT_PATTERN.matcher(password).find()) {
            return "Password must contain at least one digit";
        }
        if (!SPECIAL_CHAR_PATTERN.matcher(password).find()) {
            return "Password must contain at least one special character";
        }
        return "";
    }

    private static String validatePhone(String phone) {
        if (phone == null || phone.trim().isEmpty()) {
            return "Phone number is required";
        }
        String phoneDigits = phone.replaceAll("\\D", "");
        if (!PHONE_PATTERN.matcher(phoneDigits).matches()) {
            return "Phone number must be exactly 10 digits";
        }
        return "";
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

    private static String normalizeRole(String r) {
        if (r == null) return "";
        String u = r.toUpperCase().replace(" ", "_");
        if (u.contains("DONOR")) return "DONOR";
        if (u.contains("NGO")) return "NGO";
        return u;
    }
}
