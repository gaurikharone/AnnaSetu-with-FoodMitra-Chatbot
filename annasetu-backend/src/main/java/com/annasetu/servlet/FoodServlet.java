package com.annasetu.servlet;

import com.annasetu.dao.FoodDAO;
import com.annasetu.dao.RequestDAO;
import com.annasetu.dao.UserDAO;
import com.annasetu.model.ApiResponse;
import com.annasetu.model.FoodListing;
import com.annasetu.model.User;
import com.annasetu.util.JsonUtil;
import com.annasetu.util.MailUtil;

import javax.mail.MessagingException;
import javax.servlet.ServletException;
import javax.servlet.annotation.MultipartConfig;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.BufferedReader;
import java.io.IOException;
import java.util.List;
import java.util.Map;
import java.util.regex.Pattern;

@MultipartConfig
@WebServlet(name = "FoodServlet", urlPatterns = {"/api/food", "/api/food/my", "/api/food/bulk", "/api/test-email"})
public class FoodServlet extends HttpServlet {

    private final FoodDAO foodDAO = new FoodDAO();
    private final RequestDAO requestDAO = new RequestDAO();
    private static final Pattern PHONE_PATTERN = Pattern.compile("^[0-9]{10}$");
    private static final Pattern PINCODE_PATTERN = Pattern.compile("^[0-9]{5,6}$");

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        try {
            String path = req.getServletPath();
            if (path.endsWith("/my")) {
                Integer uid = SessionUser.userId(req);
                if (uid == null || !"DONOR".equalsIgnoreCase(SessionUser.role(req))) {
                    JsonUtil.writeJson(resp, 403, ApiResponse.fail("Donor access only"));
                    return;
                }
                List<FoodListing> list = foodDAO.listByDonor(uid);
                // Add remaining quantity info to each food item for donor
                for (FoodListing food : list) {
                    int alreadyAccepted = requestDAO.getTotalAcceptedQuantityForFood(food.getId());
                    int remainingQty = food.getQuantity() - alreadyAccepted;
                    food.setRemainingQuantity(remainingQty);
                }
                JsonUtil.writeJson(resp, 200, ApiResponse.ok(list));
                return;
            }
            if (path.endsWith("/bulk")) {
                JsonUtil.writeJson(resp, 400, ApiResponse.fail("Use POST for bulk"));
                return;
            }
            String city = req.getParameter("city");
            String type = req.getParameter("type");
            String time = req.getParameter("time");
            List<FoodListing> list = foodDAO.listAvailable(city, type, time);
            // Add remaining quantity info to each food item
            Integer currentNgoId = SessionUser.userId(req);
            for (FoodListing food : list) {
                int alreadyRequested = requestDAO.getTotalRequestedQuantityForFood(food.getId());
                int remainingQty = food.getQuantity() - alreadyRequested;
                food.setRemainingQuantity(remainingQty);
                // If NGO is logged in, show how much they already requested
                if (currentNgoId != null && "NGO".equalsIgnoreCase(SessionUser.role(req))) {
                    int requestedByThisNgo = requestDAO.getQuantityRequestedByNgo(food.getId(), currentNgoId);
                    food.setRequestedByCurrentNgo(requestedByThisNgo);
                }
            }
            JsonUtil.writeJson(resp, 200, ApiResponse.ok(list));
        } catch (Exception e) {
            JsonUtil.writeJson(resp, 500, ApiResponse.fail(e.getMessage()));
        }
    }

    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        String path = req.getServletPath();
        if (path.endsWith("/bulk")) {
            doBulk(req, resp);
            return;
        }
        Integer uid = SessionUser.userId(req);
        if (uid == null || !"DONOR".equalsIgnoreCase(SessionUser.role(req))) {
            JsonUtil.writeJson(resp, 403, ApiResponse.fail("Donor access only"));
            return;
        }
        try {
            String body = readBody(req);
            @SuppressWarnings("unchecked")
            Map<String, Object> m = JsonUtil.gson().fromJson(body, Map.class);
            
            // Validate before mapping
            String validationError = validateFoodListing(m);
            if (!validationError.isEmpty()) {
                JsonUtil.writeJson(resp, 400, ApiResponse.fail(validationError));
                return;
            }
            
            FoodListing f = mapFromJson(m, uid);
            int id = foodDAO.insert(f);
            JsonUtil.writeJson(resp, 201, ApiResponse.ok("Created", id));
        } catch (Exception e) {
            JsonUtil.writeJson(resp, 500, ApiResponse.fail(e.getMessage()));
        }
    }

    @SuppressWarnings("unchecked")
    private void doBulk(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        Integer uid = SessionUser.userId(req);
        if (uid == null || !"DONOR".equalsIgnoreCase(SessionUser.role(req))) {
            JsonUtil.writeJson(resp, 403, ApiResponse.fail("Donor access only"));
            return;
        }
        try {
            String body = readBody(req);
            List<Map<String, Object>> items = JsonUtil.gson().fromJson(body, List.class);
            int n = 0;
            for (Map<String, Object> m : items) {
                String validationError = validateFoodListing(m);
                if (!validationError.isEmpty()) {
                    JsonUtil.writeJson(resp, 400, ApiResponse.fail("Item " + (n + 1) + ": " + validationError));
                    return;
                }
                FoodListing f = mapFromJson(m, uid);
                foodDAO.insert(f);
                n++;
            }
            JsonUtil.writeJson(resp, 201, ApiResponse.ok("Bulk created", n));
        } catch (Exception e) {
            JsonUtil.writeJson(resp, 500, ApiResponse.fail(e.getMessage()));
        }
    }

    @Override
    protected void doPut(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        Integer uid = SessionUser.userId(req);
        if (uid == null || !"DONOR".equalsIgnoreCase(SessionUser.role(req))) {
            JsonUtil.writeJson(resp, 403, ApiResponse.fail("Donor access only"));
            return;
        }
        try {
            String body = readBody(req);
            @SuppressWarnings("unchecked")
            Map<String, Object> m = JsonUtil.gson().fromJson(body, Map.class);
            
            // Validate before mapping
            String validationError = validateFoodListing(m);
            if (!validationError.isEmpty()) {
                JsonUtil.writeJson(resp, 400, ApiResponse.fail(validationError));
                return;
            }
            
            int id = intVal(m.get("id"));
            FoodListing existing = foodDAO.findById(id);
            if (existing == null || existing.getDonorId() != uid) {
                JsonUtil.writeJson(resp, 404, ApiResponse.fail("Listing not found"));
                return;
            }
            FoodListing f = mapFromJson(m, uid);
            f.setId(id);
            f.setDonorId(uid);
            if (f.getImagePath() == null || f.getImagePath().isEmpty()) f.setImagePath(existing.getImagePath());
            foodDAO.update(f);
            JsonUtil.writeJson(resp, 200, ApiResponse.ok("Updated", null));
        } catch (Exception e) {
            JsonUtil.writeJson(resp, 500, ApiResponse.fail(e.getMessage()));
        }
    }

    @Override
    protected void doDelete(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        Integer uid = SessionUser.userId(req);
        if (uid == null || !"DONOR".equalsIgnoreCase(SessionUser.role(req))) {
            JsonUtil.writeJson(resp, 403, ApiResponse.fail("Donor access only"));
            return;
        }
        String idStr = req.getParameter("id");
        if (idStr == null) {
            JsonUtil.writeJson(resp, 400, ApiResponse.fail("id required"));
            return;
        }
        try {
            int id = Integer.parseInt(idStr);
            foodDAO.delete(id, uid);
            JsonUtil.writeJson(resp, 200, ApiResponse.ok("Deleted", null));
        } catch (Exception e) {
            JsonUtil.writeJson(resp, 500, ApiResponse.fail(e.getMessage()));
        }
    }

    // Validation method
    private static String validateFoodListing(Map<String, Object> m) {
        String title = str(m, "title");
        String quantity = str(m, "quantity");
        String contactPhone = str(m, "contactPhone");
        String location = str(m, "location");
        String city = str(m, "city");
        String pincode = str(m, "pincode");
        String pickupTime = str(m, "pickupTime");
        String expiryTime = str(m, "expiryTime");
        boolean packedOk = bool(m, "packedOk");
        boolean notExpiredOk = bool(m, "notExpiredOk");
        boolean hygienicOk = bool(m, "hygienicOk");

        // Food Title validation
        if (title.isEmpty()) {
            return "Food title is required";
        }
        if (title.length() < 2) {
            return "Food title must be at least 2 characters";
        }

        // Quantity validation
        if (quantity.isEmpty()) {
            return "Quantity is required";
        }
        try {
            double qty = Double.parseDouble(quantity);
            if (qty <= 0 || qty != Math.floor(qty)) {
                return "Quantity must be a positive integer";
            }
        } catch (NumberFormatException e) {
            return "Quantity must be a valid number";
        }

        // Contact Phone validation
        if (contactPhone.isEmpty()) {
            return "Contact number is required";
        }
        String phoneDigits = contactPhone.replaceAll("\\D", "");
        if (!PHONE_PATTERN.matcher(phoneDigits).matches()) {
            return "Contact number must be exactly 10 digits";
        }

        // Location validation
        if (location.isEmpty()) {
            return "Pickup address is required";
        }
        if (location.length() < 5) {
            return "Pickup address must be at least 5 characters";
        }

        // City validation
        if (city.isEmpty()) {
            return "City is required";
        }
        if (city.length() < 2) {
            return "City must be at least 2 characters";
        }

        // Pincode validation
        if (pincode.isEmpty()) {
            return "Pincode is required";
        }
        String pincodeDigits = pincode.replaceAll("\\D", "");
        if (!PINCODE_PATTERN.matcher(pincodeDigits).matches()) {
            return "Pincode must be 5-6 digits";
        }

        // Pickup Time validation
        if (pickupTime.isEmpty()) {
            return "Available from time is required";
        }

        // Expiry Time validation
        if (expiryTime.isEmpty()) {
            return "Expiry time is required";
        }

        // Safety checklist validation
        if (!packedOk || !notExpiredOk || !hygienicOk) {
            return "All safety checklist items must be confirmed (Properly packed, Not expired, Hygienic storage)";
        }

        return "";
    }

    private static FoodListing mapFromJson(Map<String, Object> m, int donorId) {
        FoodListing f = new FoodListing();
        f.setDonorId(donorId);
        f.setTitle(str(m, "title"));
        f.setType(normalizeFoodType(str(m, "type")));
        f.setQuantity(intVal(m.get("quantity")));
        f.setDescription(str(m, "description"));
        f.setLocation(str(m, "location"));
        f.setCity(str(m, "city"));
        f.setPincode(str(m, "pincode"));
        f.setPickupTime(str(m, "pickupTime"));
        f.setExpiryTime(str(m, "expiryTime"));
        f.setContactPhone(str(m, "contactPhone"));
        f.setImagePath(str(m, "imagePath"));
        f.setPackedOk(bool(m, "packedOk"));
        f.setNotExpiredOk(bool(m, "notExpiredOk"));
        f.setHygienicOk(bool(m, "hygienicOk"));
        f.setRecurring(bool(m, "recurring"));
        String st = str(m, "status");
        f.setStatus(st.isEmpty() ? "AVAILABLE" : st.toUpperCase());
        return f;
    }

    private static String normalizeFoodType(String t) {
        if (t == null) return "VEG";
        String u = t.toUpperCase().replace(" ", "_").replace("-", "_");
        if (u.contains("NON")) return "NON_VEG";
        return "VEG";
    }

    private static String str(Map<String, Object> m, String k) {
        Object v = m.get(k);
        return v == null ? "" : String.valueOf(v).trim();
    }

    private static int intVal(Object o) {
        if (o == null) return 0;
        if (o instanceof Number) return ((Number) o).intValue();
        try {
            return Integer.parseInt(String.valueOf(o));
        } catch (NumberFormatException e) {
            return 0;
        }
    }

    private static boolean bool(Map<String, Object> m, String k) {
        Object v = m.get(k);
        if (v == null) return false;
        if (v instanceof Boolean) return (Boolean) v;
        return "true".equalsIgnoreCase(String.valueOf(v)) || "1".equals(String.valueOf(v));
    }

    private static String readBody(HttpServletRequest req) throws IOException {
        StringBuilder sb = new StringBuilder();
        try (BufferedReader r = req.getReader()) {
            String line;
            while ((line = r.readLine()) != null) sb.append(line);
        }
        return sb.toString();
    }
}
