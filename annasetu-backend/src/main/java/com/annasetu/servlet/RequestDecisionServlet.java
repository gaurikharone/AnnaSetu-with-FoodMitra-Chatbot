package com.annasetu.servlet;

import com.annasetu.dao.DeliveryDAO;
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

@WebServlet(name = "RequestDecisionServlet", urlPatterns = "/api/requests/decision")
public class RequestDecisionServlet extends HttpServlet {

    private final RequestDAO requestDAO = new RequestDAO();
    private final FoodDAO foodDAO = new FoodDAO();
    private final DeliveryDAO deliveryDAO = new DeliveryDAO();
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
            String action = String.valueOf(m.get("action")).toLowerCase();

            FoodRequest fr = requestDAO.findById(requestId);
            if (fr == null) {
                JsonUtil.writeJson(resp, 404, ApiResponse.fail("Request not found"));
                return;
            }
            FoodListing food = foodDAO.findById(fr.getFoodId());
            if (food == null || food.getDonorId() != uid) {
                JsonUtil.writeJson(resp, 403, ApiResponse.fail("Not your listing"));
                return;
            }
            if (!"PENDING".equalsIgnoreCase(fr.getStatus())) {
                JsonUtil.writeJson(resp, 400, ApiResponse.fail("Request already processed"));
                return;
            }

            if ("accept".equals(action)) {
                // Calculate already accepted quantity for this food
                int alreadyAccepted = requestDAO.getTotalAcceptedQuantityForFood(fr.getFoodId());
                int remainingAfterAccept = food.getQuantity() - alreadyAccepted - fr.getQuantity();

                if (remainingAfterAccept < 0) {
                    JsonUtil.writeJson(resp, 400, ApiResponse.fail("Cannot accept: Only " + (food.getQuantity() - alreadyAccepted) + " units remaining, but request is for " + fr.getQuantity()));
                    return;
                }

                requestDAO.updateStatus(requestId, "ACCEPTED");
                deliveryDAO.ensureRowForRequest(requestId, "PENDING");
                notificationDAO.add(fr.getNgoId(), "Your request for \"" + fr.getFoodTitle() + "\" was accepted", "REQUEST_ACCEPTED");

                // Only reject other requests if food is now fully allocated
                if (remainingAfterAccept == 0) {
                    requestDAO.rejectOtherPendingForFood(fr.getFoodId(), requestId);
                    foodDAO.updateStatus(fr.getFoodId(), "FULFILLED");
                } else {
                    // Keep food available for more requests
                    foodDAO.updateStatus(fr.getFoodId(), "AVAILABLE");
                }
            } else if ("reject".equals(action)) {
                requestDAO.updateStatus(requestId, "REJECTED");
            } else {
                JsonUtil.writeJson(resp, 400, ApiResponse.fail("action must be accept or reject"));
                return;
            }

            JsonUtil.writeJson(resp, 200, ApiResponse.ok("OK", null));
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
