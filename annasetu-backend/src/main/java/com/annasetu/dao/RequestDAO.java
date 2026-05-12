package com.annasetu.dao;

import com.annasetu.model.FoodRequest;
import com.annasetu.util.DbUtil;

import java.sql.*;
import java.util.ArrayList;
import java.util.List;

public class RequestDAO {

    public int insert(FoodRequest r) throws Exception {
        String sql = "INSERT INTO food_requests (food_id,ngo_id,quantity,message,status) VALUES (?,?,?,?,?)";
        try (Connection c = DbUtil.getConnection(); PreparedStatement ps = c.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
            ps.setInt(1, r.getFoodId());
            ps.setInt(2, r.getNgoId());
            ps.setInt(3, r.getQuantity());
            ps.setString(4, r.getMessage());
            ps.setString(5, r.getStatus() != null ? r.getStatus() : "PENDING");
            ps.executeUpdate();
            try (ResultSet keys = ps.getGeneratedKeys()) {
                if (keys.next()) return keys.getInt(1);
            }
        }
        return -1;
    }

    public void updateStatus(int id, String status) throws Exception {
        String sql = "UPDATE food_requests SET status=? WHERE id=?";
        try (Connection c = DbUtil.getConnection(); PreparedStatement ps = c.prepareStatement(sql)) {
            ps.setString(1, status);
            ps.setInt(2, id);
            ps.executeUpdate();
        }
    }

    public void deleteRequest(int id) throws Exception {
        String sql = "DELETE FROM food_requests WHERE id=?";
        try (Connection c = DbUtil.getConnection(); PreparedStatement ps = c.prepareStatement(sql)) {
            ps.setInt(1, id);
            ps.executeUpdate();
        }
    }

    public void rejectOtherPendingForFood(int foodId, int exceptRequestId) throws Exception {
        String sql = "UPDATE food_requests SET status='REJECTED' WHERE food_id=? AND id<>? AND status='PENDING'";
        try (Connection c = DbUtil.getConnection(); PreparedStatement ps = c.prepareStatement(sql)) {
            ps.setInt(1, foodId);
            ps.setInt(2, exceptRequestId);
            ps.executeUpdate();
        }
    }

    public FoodRequest findById(int id) throws Exception {
        String sql = "SELECT r.*, f.title AS food_title, du.name AS donor_name, nu.name AS ngo_name FROM food_requests r JOIN food_listings f ON f.id=r.food_id JOIN users du ON du.id=f.donor_id JOIN users nu ON nu.id=r.ngo_id WHERE r.id=?";
        try (Connection c = DbUtil.getConnection(); PreparedStatement ps = c.prepareStatement(sql)) {
            ps.setInt(1, id);
            try (ResultSet rs = ps.executeQuery()) {
                if (rs.next()) return map(rs);
            }
        }
        return null;
    }

    public List<FoodRequest> listForDonor(int donorId) throws Exception {
        List<FoodRequest> list = new ArrayList<>();
        String sql = "SELECT r.*, f.title AS food_title, du.name AS donor_name, nu.name AS ngo_name FROM food_requests r JOIN food_listings f ON f.id=r.food_id JOIN users du ON du.id=f.donor_id JOIN users nu ON nu.id=r.ngo_id WHERE f.donor_id=? ORDER BY r.id DESC";
        try (Connection c = DbUtil.getConnection(); PreparedStatement ps = c.prepareStatement(sql)) {
            ps.setInt(1, donorId);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) list.add(map(rs));
            }
        }
        return list;
    }

    public List<FoodRequest> listForNgo(int ngoId) throws Exception {
        List<FoodRequest> list = new ArrayList<>();
        String sql = "SELECT r.*, f.title AS food_title, du.name AS donor_name, nu.name AS ngo_name FROM food_requests r JOIN food_listings f ON f.id=r.food_id JOIN users du ON du.id=f.donor_id JOIN users nu ON nu.id=r.ngo_id WHERE r.ngo_id=? ORDER BY r.id DESC";
        try (Connection c = DbUtil.getConnection(); PreparedStatement ps = c.prepareStatement(sql)) {
            ps.setInt(1, ngoId);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) list.add(map(rs));
            }
        }
        return list;
    }

    public List<FoodRequest> listAll() throws Exception {
        List<FoodRequest> list = new ArrayList<>();
        String sql = "SELECT r.*, f.title AS food_title, du.name AS donor_name, nu.name AS ngo_name FROM food_requests r JOIN food_listings f ON f.id=r.food_id JOIN users du ON du.id=f.donor_id JOIN users nu ON nu.id=r.ngo_id ORDER BY r.id DESC";
        try (Connection c = DbUtil.getConnection(); Statement st = c.createStatement(); ResultSet rs = st.executeQuery(sql)) {
            while (rs.next()) list.add(map(rs));
        }
        return list;
    }

    public int countByStatus(String status) throws Exception {
        String sql = "SELECT COUNT(*) FROM food_requests WHERE status=?";
        try (Connection c = DbUtil.getConnection(); PreparedStatement ps = c.prepareStatement(sql)) {
            ps.setString(1, status);
            try (ResultSet rs = ps.executeQuery()) {
                if (rs.next()) return rs.getInt(1);
            }
        }
        return 0;
    }

    public int count() throws Exception {
        try (Connection c = DbUtil.getConnection(); Statement st = c.createStatement(); ResultSet rs = st.executeQuery("SELECT COUNT(*) FROM food_requests")) {
            if (rs.next()) return rs.getInt(1);
        }
        return 0;
    }

    public int getTotalRequestedQuantityForFood(int foodId) throws Exception {
        String sql = "SELECT COALESCE(SUM(quantity), 0) FROM food_requests WHERE food_id=? AND status IN ('PENDING', 'ACCEPTED')";
        try (Connection c = DbUtil.getConnection(); PreparedStatement ps = c.prepareStatement(sql)) {
            ps.setInt(1, foodId);
            try (ResultSet rs = ps.executeQuery()) {
                if (rs.next()) return rs.getInt(1);
            }
        }
        return 0;
    }

    public int getTotalAcceptedQuantityForFood(int foodId) throws Exception {
        String sql = "SELECT COALESCE(SUM(quantity), 0) FROM food_requests WHERE food_id=? AND status='ACCEPTED'";
        try (Connection c = DbUtil.getConnection(); PreparedStatement ps = c.prepareStatement(sql)) {
            ps.setInt(1, foodId);
            try (ResultSet rs = ps.executeQuery()) {
                if (rs.next()) return rs.getInt(1);
            }
        }
        return 0;
    }

    public int getQuantityRequestedByNgo(int foodId, int ngoId) throws Exception {
        String sql = "SELECT COALESCE(SUM(quantity), 0) FROM food_requests WHERE food_id=? AND ngo_id=? AND status IN ('PENDING', 'ACCEPTED')";
        try (Connection c = DbUtil.getConnection(); PreparedStatement ps = c.prepareStatement(sql)) {
            ps.setInt(1, foodId);
            ps.setInt(2, ngoId);
            try (ResultSet rs = ps.executeQuery()) {
                if (rs.next()) return rs.getInt(1);
            }
        }
        return 0;
    }

    public boolean hasExistingRequest(int foodId, int ngoId) throws Exception {
        String sql = "SELECT COUNT(*) FROM food_requests WHERE food_id=? AND ngo_id=? AND status IN ('PENDING', 'ACCEPTED')";
        try (Connection c = DbUtil.getConnection(); PreparedStatement ps = c.prepareStatement(sql)) {
            ps.setInt(1, foodId);
            ps.setInt(2, ngoId);
            try (ResultSet rs = ps.executeQuery()) {
                if (rs.next()) return rs.getInt(1) > 0;
            }
        }
        return false;
    }

    private static FoodRequest map(ResultSet rs) throws SQLException {
        FoodRequest r = new FoodRequest();
        r.setId(rs.getInt("id"));
        r.setFoodId(rs.getInt("food_id"));
        r.setNgoId(rs.getInt("ngo_id"));
        r.setQuantity(rs.getInt("quantity"));
        r.setMessage(rs.getString("message"));
        r.setStatus(rs.getString("status"));
        r.setCreatedAt(rs.getTimestamp("created_at") != null ? rs.getTimestamp("created_at").toString() : null);
        r.setFoodTitle(rs.getString("food_title"));
        r.setDonorName(rs.getString("donor_name"));
        r.setNgoName(rs.getString("ngo_name"));
        return r;
    }
}
