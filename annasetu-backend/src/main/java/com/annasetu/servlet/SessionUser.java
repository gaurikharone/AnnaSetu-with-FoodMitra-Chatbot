package com.annasetu.servlet;

import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpSession;

public final class SessionUser {
    public static Integer userId(HttpServletRequest req) {
        HttpSession s = req.getSession(false);
        if (s == null) return null;
        Object v = s.getAttribute("userId");
        return v instanceof Integer ? (Integer) v : null;
    }

    public static String role(HttpServletRequest req) {
        HttpSession s = req.getSession(false);
        if (s == null) return null;
        Object v = s.getAttribute("role");
        return v != null ? v.toString() : null;
    }
}
