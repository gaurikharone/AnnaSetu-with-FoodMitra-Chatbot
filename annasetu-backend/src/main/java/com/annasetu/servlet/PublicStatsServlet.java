package com.annasetu.servlet;

import com.annasetu.dao.FoodDAO;
import com.annasetu.dao.UserDAO;
import com.annasetu.model.ApiResponse;
import com.annasetu.util.DbUtil;
import com.annasetu.util.JsonUtil;

import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.Statement;
import java.util.HashMap;
import java.util.Map;

@WebServlet(name = "PublicStatsServlet", urlPatterns = "/api/stats/public")
public class PublicStatsServlet extends HttpServlet {

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        try {
            Map<String, Object> data = new HashMap<>();
            UserDAO users = new UserDAO();
            FoodDAO foods = new FoodDAO();

            int ngoCount = countRole("NGO");
            int mealsSaved = sumDeliveredQuantity();
            int donationsCompleted = countDeliveriesDelivered();

            data.put("mealsSaved", mealsSaved);
            data.put("activeNgos", ngoCount);
            data.put("donationsCompleted", donationsCompleted);
            data.put("totalDonations", foods.count());
            data.put("totalUsers", users.count());

            JsonUtil.writeJson(resp, 200, ApiResponse.ok(data));
        } catch (Exception e) {
            JsonUtil.writeJson(resp, 500, ApiResponse.fail(e.getMessage()));
        }
    }

    private static int countRole(String role) throws Exception {
        String sql = "SELECT COUNT(*) FROM users WHERE role=? AND status='ACTIVE'";
        try (Connection c = DbUtil.getConnection(); PreparedStatement ps = c.prepareStatement(sql)) {
            ps.setString(1, role);
            try (ResultSet rs = ps.executeQuery()) {
                if (rs.next()) return rs.getInt(1);
            }
        }
        return 0;
    }

    private static int sumDeliveredQuantity() throws Exception {
        String sql = "SELECT COALESCE(SUM(f.quantity),0) FROM deliveries d JOIN food_requests r ON r.id=d.request_id JOIN food_listings f ON f.id=r.food_id WHERE d.status='DELIVERED'";
        try (Connection c = DbUtil.getConnection(); Statement st = c.createStatement(); ResultSet rs = st.executeQuery(sql)) {
            if (rs.next()) return rs.getInt(1);
        }
        return 0;
    }

    private static int countDeliveriesDelivered() throws Exception {
        String sql = "SELECT COUNT(*) FROM deliveries WHERE status='DELIVERED'";
        try (Connection c = DbUtil.getConnection(); Statement st = c.createStatement(); ResultSet rs = st.executeQuery(sql)) {
            if (rs.next()) return rs.getInt(1);
        }
        return 0;
    }
}
