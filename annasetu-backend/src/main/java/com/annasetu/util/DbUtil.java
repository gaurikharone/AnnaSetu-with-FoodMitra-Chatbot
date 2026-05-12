package com.annasetu.util;

import io.github.cdimascio.dotenv.Dotenv;

import java.sql.Connection;
import java.sql.DriverManager;

public final class DbUtil {

    private static String url;
    private static String user;
    private static String password;

    static {
    try {

        Dotenv dotenv = Dotenv.load();

        url = dotenv.get("DB_URL");
        user = dotenv.get("DB_USER");
        password = dotenv.get("DB_PASSWORD");

        // DEBUG
        System.out.println("DB URL = " + url);
        System.out.println("DB USER = " + user);
        System.out.println("DB PASSWORD = " + password);

        Class.forName("com.mysql.cj.jdbc.Driver");

    } catch (Exception e) {
        e.printStackTrace();
        throw new ExceptionInInitializerError(e);
    }
}

    public static Connection getConnection() throws Exception {
        return DriverManager.getConnection(url, user, password);
    }
}