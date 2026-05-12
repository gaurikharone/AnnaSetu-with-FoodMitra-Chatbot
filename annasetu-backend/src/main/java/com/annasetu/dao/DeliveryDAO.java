package com.annasetu.dao;

import com.annasetu.model.Delivery;
import com.annasetu.util.DbUtil;

import java.sql.*;
import java.util.ArrayList;
import java.util.List;

public class DeliveryDAO {

    public void ensureRowForRequest(int requestId, String initialStatus) throws Exception {
        if (findByRequestId(requestId) != null) {
            updateStatusByRequestId(requestId, initialStatus);
            return;
        }
        String sql = "INSERT INTO deliveries (request_id, status) VALUES (?,?)";
        try (Connection c = DbUtil.getConnection(); PreparedStatement ps = c.prepareStatement(sql)) {
            ps.setInt(1, requestId);
            ps.setString(2, initialStatus);
            ps.executeUpdate();
        }
    }

    public void updateStatusByRequestId(int requestId, String status) throws Exception {
        String sql = "UPDATE deliveries SET status=? WHERE request_id=?";
        try (Connection c = DbUtil.getConnection(); PreparedStatement ps = c.prepareStatement(sql)) {
            ps.setString(1, status);
            ps.setInt(2, requestId);
            ps.executeUpdate();
        }
    }

    public List<Delivery> listForDonor(int donorId) throws Exception {
        List<Delivery> list = new ArrayList<>();
        String sql = "SELECT d.*, r.food_id, f.title AS food_title, nu.name AS ngo_name FROM deliveries d JOIN food_requests r ON r.id=d.request_id JOIN food_listings f ON f.id=r.food_id JOIN users nu ON nu.id=r.ngo_id WHERE f.donor_id=? ORDER BY d.id DESC";
        try (Connection c = DbUtil.getConnection(); PreparedStatement ps = c.prepareStatement(sql)) {
            ps.setInt(1, donorId);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) list.add(map(rs));
            }
        }
        return list;
    }

    public List<Delivery> listForNgo(int ngoId) throws Exception {
        List<Delivery> list = new ArrayList<>();
        String sql = "SELECT d.*, r.food_id, f.title AS food_title, nu.name AS ngo_name FROM deliveries d JOIN food_requests r ON r.id=d.request_id JOIN food_listings f ON f.id=r.food_id JOIN users nu ON nu.id=r.ngo_id WHERE r.ngo_id=? ORDER BY d.id DESC";
        try (Connection c = DbUtil.getConnection(); PreparedStatement ps = c.prepareStatement(sql)) {
            ps.setInt(1, ngoId);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) list.add(map(rs));
            }
        }
        return list;
    }

    public Delivery findByRequestId(int requestId) throws Exception {
        String sql = "SELECT d.*, r.food_id, f.title AS food_title, nu.name AS ngo_name FROM deliveries d JOIN food_requests r ON r.id=d.request_id JOIN food_listings f ON f.id=r.food_id JOIN users nu ON nu.id=r.ngo_id WHERE d.request_id=?";
        try (Connection c = DbUtil.getConnection(); PreparedStatement ps = c.prepareStatement(sql)) {
            ps.setInt(1, requestId);
            try (ResultSet rs = ps.executeQuery()) {
                if (rs.next()) return map(rs);
            }
        }
        return null;
    }

    private static Delivery map(ResultSet rs) throws SQLException {
        Delivery d = new Delivery();
        d.setId(rs.getInt("id"));
        d.setRequestId(rs.getInt("request_id"));
        d.setStatus(rs.getString("status"));
        d.setUpdatedAt(rs.getTimestamp("updated_at") != null ? rs.getTimestamp("updated_at").toString() : null);
        d.setFoodId(rs.getInt("food_id"));
        d.setFoodTitle(rs.getString("food_title"));
        d.setNgoName(rs.getString("ngo_name"));
        return d;
    }
}
