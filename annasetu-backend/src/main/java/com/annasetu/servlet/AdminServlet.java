package com.annasetu.servlet;

import com.annasetu.dao.FoodDAO;
import com.annasetu.dao.RequestDAO;
import com.annasetu.dao.UserDAO;
import com.annasetu.model.ApiResponse;
import com.annasetu.util.DbUtil;
import com.annasetu.util.JsonUtil;

import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.BufferedReader;
import java.io.IOException;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@WebServlet(name = "AdminServlet", urlPatterns = {
        "/api/admin/stats",
        "/api/admin/users",
        "/api/admin/users/*",
        "/api/admin/user",
        "/api/admin/user/*",
        "/api/admin/food",
        "/api/admin/food/*",
        "/api/admin/requests",
        "/api/admin/requests/*",
        "/api/admin/reports",
        "/api/admin/donors",
        "/api/admin/donors/*",
        "/api/admin/ngos",
        "/api/admin/ngos/*"
})
public class AdminServlet extends HttpServlet {

    private final UserDAO userDAO = new UserDAO();
    private final FoodDAO foodDAO = new FoodDAO();
    private final RequestDAO requestDAO = new RequestDAO();

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        if (!isAdmin(req)) {
            JsonUtil.writeJson(resp, 403, ApiResponse.fail("Admin only"));
            return;
        }
        String path = requestPath(req);
        try {
            if (path.endsWith("/stats")) {
                Map<String, Object> data = new HashMap<>();
                data.put("totalUsers", userDAO.count());
                data.put("totalDonations", foodDAO.count());
                data.put("activeRequests", requestDAO.countByStatus("PENDING"));
                data.put("acceptedRequests", requestDAO.countByStatus("ACCEPTED"));
                data.put("donorCount", countUsersByRole("DONOR"));
                data.put("ngoCount", countUsersByRole("NGO"));
                JsonUtil.writeJson(resp, 200, ApiResponse.ok(data));
                return;
            }
            if (path.endsWith("/users")) {
                JsonUtil.writeJson(resp, 200, ApiResponse.ok(userDAO.listAll()));
                return;
            }
            if (path.endsWith("/food")) {
                JsonUtil.writeJson(resp, 200, ApiResponse.ok(foodDAO.listAll()));
                return;
            }
            if (path.endsWith("/requests")) {
                JsonUtil.writeJson(resp, 200, ApiResponse.ok(requestDAO.listAll()));
                return;
            }
            if (path.endsWith("/reports")) {
                JsonUtil.writeJson(resp, 200, ApiResponse.ok(dailyReport()));
                return;
            }
            if (path.endsWith("/donors")) {
                JsonUtil.writeJson(resp, 200, ApiResponse.ok(userDAO.listByRole("DONOR")));
                return;
            }
            if (path.endsWith("/ngos")) {
                JsonUtil.writeJson(resp, 200, ApiResponse.ok(userDAO.listByRole("NGO")));
                return;
            }
            JsonUtil.writeJson(resp, 404, ApiResponse.fail("Unknown"));
        } catch (Exception e) {
            JsonUtil.writeJson(resp, 500, ApiResponse.fail(e.getMessage()));
        }
    }

    @Override
    protected void doPut(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        if (!isAdmin(req)) {
            JsonUtil.writeJson(resp, 403, ApiResponse.fail("Admin only"));
            return;
        }
        String path = requestPath(req);
        try {
            if (path.endsWith("/user")) {
                String body = readBody(req);
                @SuppressWarnings("unchecked")
                Map<String, Object> m = JsonUtil.gson().fromJson(body, Map.class);
                int id = intVal(m.get("id"));
                String status = String.valueOf(m.get("status")).toUpperCase();
                userDAO.updateStatus(id, status);
                JsonUtil.writeJson(resp, 200, ApiResponse.ok("Updated", null));
                return;
            }
            if (path.endsWith("/requests")) {
                String body = readBody(req);
                @SuppressWarnings("unchecked")
                Map<String, Object> m = JsonUtil.gson().fromJson(body, Map.class);
                int id = intVal(m.get("id"));
                String status = String.valueOf(m.get("status")).toUpperCase();
                requestDAO.updateStatus(id, status);
                JsonUtil.writeJson(resp, 200, ApiResponse.ok("Updated", null));
                return;
            }
            JsonUtil.writeJson(resp, 404, ApiResponse.fail("Unknown"));
        } catch (Exception e) {
            JsonUtil.writeJson(resp, 500, ApiResponse.fail(e.getMessage()));
        }
    }

    @Override
    protected void doDelete(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        if (!isAdmin(req)) {
            JsonUtil.writeJson(resp, 403, ApiResponse.fail("Admin only"));
            return;
        }
        String path = requestPath(req);
        try {
            if (path.endsWith("/user") || path.endsWith("/users")) {
                String idStr = req.getParameter("id");
                if (idStr == null) {
                    JsonUtil.writeJson(resp, 400, ApiResponse.fail("id required"));
                    return;
                }
                int id = Integer.parseInt(idStr);
                userDAO.deleteUser(id);
                JsonUtil.writeJson(resp, 200, ApiResponse.ok("Deleted", null));
                return;
            }
            if (path.endsWith("/food")) {
                String idStr = req.getParameter("id");
                if (idStr == null) {
                    JsonUtil.writeJson(resp, 400, ApiResponse.fail("id required"));
                    return;
                }
                int id = Integer.parseInt(idStr);
                try (Connection c = DbUtil.getConnection(); PreparedStatement ps = c.prepareStatement("DELETE FROM food_listings WHERE id=?")) {
                    ps.setInt(1, id);
                    ps.executeUpdate();
                }
                JsonUtil.writeJson(resp, 200, ApiResponse.ok("Deleted", null));
                return;
            }
            if (path.endsWith("/requests")) {
                String idStr = req.getParameter("id");
                if (idStr == null) {
                    JsonUtil.writeJson(resp, 400, ApiResponse.fail("id required"));
                    return;
                }
                int id = Integer.parseInt(idStr);
                requestDAO.deleteRequest(id);
                JsonUtil.writeJson(resp, 200, ApiResponse.ok("Deleted", null));
                return;
            }
            JsonUtil.writeJson(resp, 404, ApiResponse.fail("Unknown"));
        } catch (Exception e) {
            JsonUtil.writeJson(resp, 500, ApiResponse.fail(e.getMessage()));
        }
    }

    private List<Map<String, Object>> dailyReport() throws Exception {
        List<Map<String, Object>> rows = new ArrayList<>();
        String sql = "SELECT DATE(created_at) AS d, COUNT(*) AS cnt FROM food_listings GROUP BY DATE(created_at) ORDER BY d DESC LIMIT 30";
        try (Connection c = DbUtil.getConnection(); PreparedStatement ps = c.prepareStatement(sql); ResultSet rs = ps.executeQuery()) {
            while (rs.next()) {
                Map<String, Object> row = new HashMap<>();
                row.put("date", rs.getString("d"));
                row.put("donations", rs.getInt("cnt"));
                rows.add(row);
            }
        }
        return rows;
    }

    private static boolean isAdmin(HttpServletRequest req) {
        Integer uid = SessionUser.userId(req);
        String role = SessionUser.role(req);
        return uid != null && "ADMIN".equalsIgnoreCase(role);
    }

    private static String requestPath(HttpServletRequest req) {
        String servletPath = req.getServletPath();
        String pathInfo = req.getPathInfo();
        String path = servletPath + (pathInfo == null ? "" : pathInfo);
        if (path == null || path.isEmpty()) {
            String uri = req.getRequestURI();
            String ctx = req.getContextPath();
            path = uri.substring(ctx.length());
        }
        int semicolon = path.indexOf(';');
        if (semicolon >= 0) {
            path = path.substring(0, semicolon);
        }
        return path.replaceAll("/+$", "");
    }

    private static String readBody(HttpServletRequest req) throws IOException {
        StringBuilder sb = new StringBuilder();
        try (BufferedReader r = req.getReader()) {
            String line;
            while ((line = r.readLine()) != null) sb.append(line);
        }
        return sb.toString();
    }

    private static int intVal(Object o) {
        if (o instanceof Number) return ((Number) o).intValue();
        return Integer.parseInt(String.valueOf(o));
    }

    private int countUsersByRole(String role) throws Exception {
        try (Connection c = DbUtil.getConnection(); 
             PreparedStatement ps = c.prepareStatement("SELECT COUNT(*) FROM users WHERE role = ?")) {
            ps.setString(1, role);
            try (ResultSet rs = ps.executeQuery()) {
                if (rs.next()) return rs.getInt(1);
            }
        }
        return 0;
    }
}
