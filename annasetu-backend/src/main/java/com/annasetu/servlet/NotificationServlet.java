package com.annasetu.servlet;

import com.annasetu.dao.NotificationDAO;
import com.annasetu.model.ApiResponse;
import com.annasetu.util.JsonUtil;

import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.Map;

@SuppressWarnings("unchecked")
@WebServlet(name = "NotificationServlet", urlPatterns = "/api/notifications")
public class NotificationServlet extends HttpServlet {

    private final NotificationDAO notificationDAO = new NotificationDAO();

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        Integer uid = SessionUser.userId(req);
        if (uid == null) {
            JsonUtil.writeJson(resp, 401, ApiResponse.fail("Login required"));
            return;
        }
        try {
            JsonUtil.writeJson(resp, 200, ApiResponse.ok(notificationDAO.listForUser(uid, 50)));
        } catch (Exception e) {
            JsonUtil.writeJson(resp, 500, ApiResponse.fail(e.getMessage()));
        }
    }

    @Override
    protected void doPut(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        Integer uid = SessionUser.userId(req);
        if (uid == null) {
            JsonUtil.writeJson(resp, 401, ApiResponse.fail("Login required"));
            return;
        }
        try {
            String body = req.getReader().lines().reduce("", (a, b) -> a + b);
            Map<String, Object> data = JsonUtil.gson().fromJson(body, Map.class);
            Integer notificationId = ((Number) data.get("id")).intValue();
            notificationDAO.markRead(notificationId, uid);
            JsonUtil.writeJson(resp, 200, ApiResponse.ok("Marked as read"));
        } catch (Exception e) {
            JsonUtil.writeJson(resp, 500, ApiResponse.fail(e.getMessage()));
        }
    }
}
