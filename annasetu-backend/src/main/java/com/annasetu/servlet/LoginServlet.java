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
import javax.servlet.http.HttpSession;
import java.io.BufferedReader;
import java.io.IOException;
import java.util.HashMap;
import java.util.Map;

@WebServlet(name = "LoginServlet", urlPatterns = "/api/login")
public class LoginServlet extends HttpServlet {

    private final UserDAO userDAO = new UserDAO();

    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        req.setCharacterEncoding("UTF-8");
        String ct = req.getContentType() != null ? req.getContentType() : "";
        try {
            String email;
            String password;
            String role;

            if (ct.contains("application/x-www-form-urlencoded")) {
                email = nullToEmpty(req.getParameter("email"));
                password = nullToEmpty(req.getParameter("password"));
                role = normalizeRole(nullToEmpty(req.getParameter("role")));
            } else {
                String body = readBody(req);
                @SuppressWarnings("unchecked")
                Map<String, Object> m = JsonUtil.gson().fromJson(body, Map.class);
                email = str(m, "email");
                password = str(m, "password");
                role = normalizeRole(str(m, "role"));
            }

            boolean fromJsp = "1".equals(req.getParameter("fromJsp"));

            if (email.isEmpty() || password.isEmpty()) {
                respondJsonOrJsp(req, resp, fromJsp, false, 400, "Email and password required", null);
                return;
            }

            User u = userDAO.findByEmail(email);
            if (u == null || !PasswordUtil.verify(password, u.getPassword())) {
                respondJsonOrJsp(req, resp, fromJsp, false, 401, "Invalid credentials", null);
                return;
            }
            if (!"ACTIVE".equalsIgnoreCase(u.getStatus())) {
                respondJsonOrJsp(req, resp, fromJsp, false, 403, "Account disabled", null);
                return;
            }
            if (!role.isEmpty() && !u.getRole().equalsIgnoreCase(role)) {
                respondJsonOrJsp(req, resp, fromJsp, false, 403, "Role does not match account", null);
                return;
            }

            HttpSession session = req.getSession(true);
            session.setAttribute("userId", u.getId());
            session.setAttribute("role", u.getRole());
            session.setAttribute("userName", u.getName());
            session.setAttribute("userEmail", u.getEmail());

            Map<String, Object> data = new HashMap<>();
            data.put("id", u.getId());
            data.put("name", u.getName());
            data.put("email", u.getEmail());
            data.put("phone", u.getPhone());
            data.put("role", u.getRole());
            data.put("donorSubtype", u.getDonorSubtype());

            respondJsonOrJsp(req, resp, fromJsp, true, 200, "OK", data);
        } catch (Exception e) {
            respondJsonOrJsp(req, resp, "1".equals(req.getParameter("fromJsp")), false, 500, e.getMessage(), null);
        }
    }

    private void respondJsonOrJsp(HttpServletRequest req, HttpServletResponse resp, boolean fromJsp, boolean ok, int status, String msg, Map<String, Object> data) throws IOException {
        if (fromJsp && ctIsForm(req)) {
            if (ok) {
                String role = (String) req.getSession().getAttribute("role");
                String path = "/jsp/login-success.jsp";
                if ("DONOR".equalsIgnoreCase(role)) path = "/jsp/donor-home.jsp";
                else if ("NGO".equalsIgnoreCase(role)) path = "/jsp/ngo-home.jsp";
                else if ("ADMIN".equalsIgnoreCase(role)) path = "/jsp/admin-home.jsp";
                try {
                    req.getRequestDispatcher(path).forward(req, resp);
                } catch (ServletException e) {
                    resp.sendRedirect(req.getContextPath() + path);
                }
            } else {
                req.setAttribute("error", msg);
                try {
                    req.getRequestDispatcher("/login.jsp").forward(req, resp);
                } catch (ServletException e) {
                    resp.sendError(status, msg);
                }
            }
            return;
        }
        if (ok) JsonUtil.writeJson(resp, status, ApiResponse.ok(msg, data));
        else JsonUtil.writeJson(resp, status, ApiResponse.fail(msg));
    }

    private static boolean ctIsForm(HttpServletRequest req) {
        String ct = req.getContentType();
        return ct != null && ct.contains("application/x-www-form-urlencoded");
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

    private static String nullToEmpty(String s) {
        return s == null ? "" : s.trim();
    }

    private static String normalizeRole(String r) {
        if (r == null || r.isEmpty()) return "";
        String u = r.toUpperCase().replace(" ", "_");
        if (u.contains("DONOR")) return "DONOR";
        if (u.contains("NGO")) return "NGO";
        if (u.contains("ADMIN")) return "ADMIN";
        return u;
    }
}
