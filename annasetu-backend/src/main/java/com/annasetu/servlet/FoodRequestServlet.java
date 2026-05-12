package com.annasetu.servlet;

import com.annasetu.dao.FoodDAO;
import com.annasetu.dao.NotificationDAO;
import com.annasetu.dao.RequestDAO;
import com.annasetu.model.ApiResponse;
import com.annasetu.model.FoodListing;
import com.annasetu.model.FoodRequest;
import com.annasetu.util.JsonUtil;

import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.BufferedReader;
import java.io.IOException;
import java.util.Map;

@WebServlet(name = "FoodRequestServlet", urlPatterns = {"/api/requests", "/api/requests/donor", "/api/requests/ngo"})
public class FoodRequestServlet extends HttpServlet {

    private final RequestDAO requestDAO = new RequestDAO();
    private final FoodDAO foodDAO = new FoodDAO();
    private final NotificationDAO notificationDAO = new NotificationDAO();

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        try {
            String path = req.getServletPath();
            Integer uid = SessionUser.userId(req);
            if (uid == null) {
                JsonUtil.writeJson(resp, 401, ApiResponse.fail("Login required"));
                return;
            }
            if (path.endsWith("/donor")) {
                if (!"DONOR".equalsIgnoreCase(SessionUser.role(req))) {
                    JsonUtil.writeJson(resp, 403, ApiResponse.fail("Donor only"));
                    return;
                }
                JsonUtil.writeJson(resp, 200, ApiResponse.ok(requestDAO.listForDonor(uid)));
                return;
            }
            if (path.endsWith("/ngo")) {
                if (!"NGO".equalsIgnoreCase(SessionUser.role(req))) {
                    JsonUtil.writeJson(resp, 403, ApiResponse.fail("NGO only"));
                    return;
                }
                JsonUtil.writeJson(resp, 200, ApiResponse.ok(requestDAO.listForNgo(uid)));
                return;
            }
            JsonUtil.writeJson(resp, 400, ApiResponse.fail("Use /donor or /ngo"));
        } catch (Exception e) {
            JsonUtil.writeJson(resp, 500, ApiResponse.fail(e.getMessage()));
        }
    }

    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        Integer uid = SessionUser.userId(req);
        if (uid == null || !"NGO".equalsIgnoreCase(SessionUser.role(req))) {
            JsonUtil.writeJson(resp, 403, ApiResponse.fail("NGO only"));
            return;
        }
        try {
            String body = readBody(req);
            @SuppressWarnings("unchecked")
            Map<String, Object> m = JsonUtil.gson().fromJson(body, Map.class);
            int foodId = intVal(m.get("foodId"));
            int qty = intVal(m.get("quantity"));
            String message = m.get("message") != null ? String.valueOf(m.get("message")) : "";

            FoodListing food = foodDAO.findById(foodId);
            if (food == null || !"AVAILABLE".equalsIgnoreCase(food.getStatus())) {
                JsonUtil.writeJson(resp, 400, ApiResponse.fail("Food not available"));
                return;
            }

            // Calculate remaining quantity (excluding rejected requests)
            int alreadyRequested = requestDAO.getTotalRequestedQuantityForFood(foodId);
            int remainingQty = food.getQuantity() - alreadyRequested;

            if (remainingQty <= 0) {
                JsonUtil.writeJson(resp, 400, ApiResponse.fail("Sorry, this food is fully allocated. No quantity remaining."));
                return;
            }

            if (qty <= 0) {
                JsonUtil.writeJson(resp, 400, ApiResponse.fail("Quantity must be greater than 0"));
                return;
            }

            if (qty > remainingQty) {
                JsonUtil.writeJson(resp, 400, ApiResponse.fail("Only " + remainingQty + " units remaining. Please request " + remainingQty + " or less."));
                return;
            }

            FoodRequest r = new FoodRequest();
            r.setFoodId(foodId);
            r.setNgoId(uid);
            r.setQuantity(qty);
            r.setMessage(message);
            r.setStatus("PENDING");
            int id = requestDAO.insert(r);

            notificationDAO.add(food.getDonorId(), "New food request for \"" + food.getTitle() + "\"", "NEW_REQUEST");

            Map<String, Object> data = Map.of("id", id);
            JsonUtil.writeJson(resp, 201, ApiResponse.ok("Request sent", data));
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

    private static int intVal(Object o) {
        if (o instanceof Number) return ((Number) o).intValue();
        return Integer.parseInt(String.valueOf(o));
    }
}
