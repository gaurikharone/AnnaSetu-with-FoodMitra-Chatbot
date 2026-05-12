package com.annasetu.dao;

import com.annasetu.model.FoodListing;
import com.annasetu.util.DbUtil;

import java.sql.*;
import java.util.ArrayList;
import java.util.List;

public class FoodDAO {

    public int insert(FoodListing f) throws Exception {
        String sql = "INSERT INTO food_listings (donor_id,title,type,quantity,description,location,city,pincode,pickup_time,expiry_time,contact_phone,image_path,packed_ok,not_expired_ok,hygienic_ok,recurring,status) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)";
        try (Connection c = DbUtil.getConnection(); PreparedStatement ps = c.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
            ps.setInt(1, f.getDonorId());
            ps.setString(2, f.getTitle());
            ps.setString(3, f.getType());
            ps.setInt(4, f.getQuantity());
            ps.setString(5, f.getDescription());
            ps.setString(6, f.getLocation());
            ps.setString(7, f.getCity());
            ps.setString(8, f.getPincode());
            ps.setString(9, f.getPickupTime());
            ps.setString(10, f.getExpiryTime());
            ps.setString(11, f.getContactPhone());
            ps.setString(12, f.getImagePath());
            ps.setInt(13, f.isPackedOk() ? 1 : 0);
            ps.setInt(14, f.isNotExpiredOk() ? 1 : 0);
            ps.setInt(15, f.isHygienicOk() ? 1 : 0);
            ps.setInt(16, f.isRecurring() ? 1 : 0);
            ps.setString(17, f.getStatus() != null ? f.getStatus() : "AVAILABLE");
            ps.executeUpdate();
            try (ResultSet keys = ps.getGeneratedKeys()) {
                if (keys.next()) return keys.getInt(1);
            }
        }
        return -1;
    }

    public void update(FoodListing f) throws Exception {
        String sql = "UPDATE food_listings SET title=?,type=?,quantity=?,description=?,location=?,city=?,pincode=?,pickup_time=?,expiry_time=?,contact_phone=?,image_path=?,packed_ok=?,not_expired_ok=?,hygienic_ok=?,recurring=?,status=? WHERE id=? AND donor_id=?";
        try (Connection c = DbUtil.getConnection(); PreparedStatement ps = c.prepareStatement(sql)) {
            ps.setString(1, f.getTitle());
            ps.setString(2, f.getType());
            ps.setInt(3, f.getQuantity());
            ps.setString(4, f.getDescription());
            ps.setString(5, f.getLocation());
            ps.setString(6, f.getCity());
            ps.setString(7, f.getPincode());
            ps.setString(8, f.getPickupTime());
            ps.setString(9, f.getExpiryTime());
            ps.setString(10, f.getContactPhone());
            ps.setString(11, f.getImagePath());
            ps.setInt(12, f.isPackedOk() ? 1 : 0);
            ps.setInt(13, f.isNotExpiredOk() ? 1 : 0);
            ps.setInt(14, f.isHygienicOk() ? 1 : 0);
            ps.setInt(15, f.isRecurring() ? 1 : 0);
            ps.setString(16, f.getStatus());
            ps.setInt(17, f.getId());
            ps.setInt(18, f.getDonorId());
            ps.executeUpdate();
        }
    }

    public void delete(int id, int donorId) throws Exception {
        String sql = "DELETE FROM food_listings WHERE id=? AND donor_id=?";
        try (Connection c = DbUtil.getConnection(); PreparedStatement ps = c.prepareStatement(sql)) {
            ps.setInt(1, id);
            ps.setInt(2, donorId);
            ps.executeUpdate();
        }
    }

    public FoodListing findById(int id) throws Exception {
        String sql = "SELECT f.*, u.name AS donor_name FROM food_listings f JOIN users u ON u.id=f.donor_id WHERE f.id=?";
        try (Connection c = DbUtil.getConnection(); PreparedStatement ps = c.prepareStatement(sql)) {
            ps.setInt(1, id);
            try (ResultSet rs = ps.executeQuery()) {
                if (rs.next()) return map(rs);
            }
        }
        return null;
    }

    public List<FoodListing> listByDonor(int donorId) throws Exception {
        List<FoodListing> list = new ArrayList<>();
        String sql = "SELECT f.*, u.name AS donor_name FROM food_listings f JOIN users u ON u.id=f.donor_id WHERE f.donor_id=? ORDER BY f.id DESC";
        try (Connection c = DbUtil.getConnection(); PreparedStatement ps = c.prepareStatement(sql)) {
            ps.setInt(1, donorId);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) list.add(map(rs));
            }
        }
        return list;
    }

    public List<FoodListing> listAvailable(String city, String type, String pickupHint) throws Exception {
        List<FoodListing> list = new ArrayList<>();
        StringBuilder sql = new StringBuilder(
                "SELECT f.*, u.name AS donor_name FROM food_listings f JOIN users u ON u.id=f.donor_id WHERE f.status='AVAILABLE'");
        List<Object> params = new ArrayList<>();
        if (city != null && !city.isBlank()) {
            sql.append(" AND (f.city LIKE ? OR f.location LIKE ?)");
            params.add("%" + city + "%");
            params.add("%" + city + "%");
        }
        if (type != null && !type.isBlank() && !"ALL".equalsIgnoreCase(type)) {
            sql.append(" AND f.type=?");
            params.add(type.toUpperCase().replace("-", "_"));
        }
        if (pickupHint != null && !pickupHint.isBlank()) {
            sql.append(" AND f.pickup_time LIKE ?");
            params.add("%" + pickupHint + "%");
        }
        sql.append(" ORDER BY f.id DESC");
        try (Connection c = DbUtil.getConnection(); PreparedStatement ps = c.prepareStatement(sql.toString())) {
            for (int i = 0; i < params.size(); i++) ps.setObject(i + 1, params.get(i));
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) list.add(map(rs));
            }
        }
        return list;
    }

    public List<FoodListing> listAll() throws Exception {
        List<FoodListing> list = new ArrayList<>();
        String sql = "SELECT f.*, u.name AS donor_name FROM food_listings f JOIN users u ON u.id=f.donor_id ORDER BY f.id DESC";
        try (Connection c = DbUtil.getConnection(); Statement st = c.createStatement(); ResultSet rs = st.executeQuery(sql)) {
            while (rs.next()) list.add(map(rs));
        }
        return list;
    }

    public void updateStatus(int foodId, String status) throws Exception {
        String sql = "UPDATE food_listings SET status=? WHERE id=?";
        try (Connection c = DbUtil.getConnection(); PreparedStatement ps = c.prepareStatement(sql)) {
            ps.setString(1, status);
            ps.setInt(2, foodId);
            ps.executeUpdate();
        }
    }

    public int count() throws Exception {
        try (Connection c = DbUtil.getConnection(); Statement st = c.createStatement(); ResultSet rs = st.executeQuery("SELECT COUNT(*) FROM food_listings")) {
            if (rs.next()) return rs.getInt(1);
        }
        return 0;
    }

    private static FoodListing map(ResultSet rs) throws SQLException {
        FoodListing f = new FoodListing();
        f.setId(rs.getInt("id"));
        f.setDonorId(rs.getInt("donor_id"));
        f.setTitle(rs.getString("title"));
        f.setType(rs.getString("type"));
        f.setQuantity(rs.getInt("quantity"));
        f.setDescription(rs.getString("description"));
        f.setLocation(rs.getString("location"));
        f.setCity(rs.getString("city"));
        f.setPincode(rs.getString("pincode"));
        f.setPickupTime(rs.getString("pickup_time"));
        f.setExpiryTime(rs.getString("expiry_time"));
        f.setContactPhone(rs.getString("contact_phone"));
        f.setImagePath(rs.getString("image_path"));
        f.setPackedOk(rs.getInt("packed_ok") == 1);
        f.setNotExpiredOk(rs.getInt("not_expired_ok") == 1);
        f.setHygienicOk(rs.getInt("hygienic_ok") == 1);
        f.setRecurring(rs.getInt("recurring") == 1);
        f.setStatus(rs.getString("status"));
        f.setCreatedAt(rs.getTimestamp("created_at") != null ? rs.getTimestamp("created_at").toString() : null);
        try {
            f.setDonorName(rs.getString("donor_name"));
        } catch (SQLException ignored) { }
        return f;
    }
}
