package com.annasetu.servlet;

import com.annasetu.dao.UserDAO;
import com.annasetu.model.ApiResponse;
import com.annasetu.model.User;
import com.annasetu.util.JsonUtil;

import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.HashMap;
import java.util.Map;

@WebServlet(name = "MeServlet", urlPatterns = "/api/me")
public class MeServlet extends HttpServlet {

    private final UserDAO userDAO = new UserDAO();

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        Integer uid = SessionUser.userId(req);
        if (uid == null) {
            JsonUtil.writeJson(resp, 401, ApiResponse.fail("Not logged in"));
            return;
        }
        try {
            User u = userDAO.findById(uid);
            if (u == null) {
                JsonUtil.writeJson(resp, 401, ApiResponse.fail("Invalid session"));
                return;
            }
            Map<String, Object> data = new HashMap<>();
            data.put("id", u.getId());
            data.put("name", u.getName());
            data.put("email", u.getEmail());
            data.put("phone", u.getPhone());
            data.put("role", u.getRole());
            data.put("donorSubtype", u.getDonorSubtype());
            JsonUtil.writeJson(resp, 200, ApiResponse.ok(data));
        } catch (Exception e) {
            JsonUtil.writeJson(resp, 500, ApiResponse.fail(e.getMessage()));
        }
    }
}
