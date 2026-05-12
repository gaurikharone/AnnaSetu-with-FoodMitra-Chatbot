package com.annasetu.util;

import at.favre.lib.crypto.bcrypt.BCrypt;

public final class PasswordUtil {
    public static String hash(String plain) {
        return BCrypt.withDefaults().hashToString(10, plain.toCharArray());
    }

    public static boolean verify(String plain, String hash) {
        if (hash == null || plain == null) return false;
        return BCrypt.verifyer().verify(plain.toCharArray(), hash).verified;
    }
}
