package com.annasetu.servlet;

import com.annasetu.dao.DeliveryDAO;
import com.annasetu.dao.FoodDAO;
import com.annasetu.dao.NotificationDAO;
import com.annasetu.dao.RequestDAO;
import com.annasetu.model.ApiResponse;
import com.annasetu.model.Delivery;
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

@WebServlet(name = "DeliveryStatusServlet", urlPatterns = "/api/delivery/status")
public class DeliveryStatusServlet extends HttpServlet {

    private final DeliveryDAO deliveryDAO = new DeliveryDAO();
    private final RequestDAO requestDAO = new RequestDAO();
    private final FoodDAO foodDAO = new FoodDAO();
    private final NotificationDAO notificationDAO = new NotificationDAO();

    @Override
    protected void doPut(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        Integer uid = SessionUser.userId(req);
        if (uid == null || !"DONOR".equalsIgnoreCase(SessionUser.role(req))) {
            JsonUtil.writeJson(resp, 403, ApiResponse.fail("Donor only"));
            return;
        }
        try {
            String body = readBody(req);
            @SuppressWarnings("unchecked")
            Map<String, Object> m = JsonUtil.gson().fromJson(body, Map.class);
            int requestId = intVal(m.get("requestId"));
            String status = String.valueOf(m.get("status")).toUpperCase().replace(" ", "_");

            if (!"PICKED_UP".equals(status) && !"DELIVERED".equals(status)) {
                JsonUtil.writeJson(resp, 400, ApiResponse.fail("status must be PICKED_UP or DELIVERED"));
                return;
            }

            FoodRequest fr = requestDAO.findById(requestId);
            if (fr == null || !"ACCEPTED".equalsIgnoreCase(fr.getStatus())) {
                JsonUtil.writeJson(resp, 400, ApiResponse.fail("Invalid request state"));
                return;
            }
            FoodListing food = foodDAO.findById(fr.getFoodId());
            if (food == null || food.getDonorId() != uid) {
                JsonUtil.writeJson(resp, 403, ApiResponse.fail("Not your listing"));
                return;
            }

            Delivery d = deliveryDAO.findByRequestId(requestId);
            if (d == null) {
                deliveryDAO.ensureRowForRequest(requestId, "PENDING");
                d = deliveryDAO.findByRequestId(requestId);
            }

            String current = d != null ? d.getStatus() : "PENDING";
            if ("PICKED_UP".equals(status) && !"PENDING".equals(current)) {
                JsonUtil.writeJson(resp, 400, ApiResponse.fail("Invalid pickup transition"));
                return;
            }
            if ("DELIVERED".equals(status) && !"PICKED_UP".equals(current)) {
                JsonUtil.writeJson(resp, 400, ApiResponse.fail("Mark picked up before delivered"));
                return;
            }

            deliveryDAO.updateStatusByRequestId(requestId, status);
            if ("DELIVERED".equals(status)) {
                foodDAO.updateStatus(fr.getFoodId(), "COMPLETED");
                notificationDAO.add(fr.getNgoId(), "Delivery completed for \"" + fr.getFoodTitle() + "\"", "DELIVERY_DONE");
            } else {
                notificationDAO.add(fr.getNgoId(), "Food picked up for \"" + fr.getFoodTitle() + "\"", "PICKED_UP");
            }

            JsonUtil.writeJson(resp, 200, ApiResponse.ok("Updated", null));
        } catch (Exception e) {
            JsonUtil.writeJson(resp, 500, ApiResponse.fail(e.getMessage()));
        }
    }

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        Integer uid = SessionUser.userId(req);
        if (uid == null) {
            JsonUtil.writeJson(resp, 401, ApiResponse.fail("Login required"));
            return;
        }
        try {
            String role = SessionUser.role(req);
            if ("DONOR".equalsIgnoreCase(role)) {
                JsonUtil.writeJson(resp, 200, ApiResponse.ok(deliveryDAO.listForDonor(uid)));
            } else if ("NGO".equalsIgnoreCase(role)) {
                JsonUtil.writeJson(resp, 200, ApiResponse.ok(deliveryDAO.listForNgo(uid)));
            } else {
                JsonUtil.writeJson(resp, 403, ApiResponse.fail("Not allowed"));
            }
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
