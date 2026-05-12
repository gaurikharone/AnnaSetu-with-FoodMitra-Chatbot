package com.annasetu.servlet;

import com.annasetu.model.ApiResponse;
import com.annasetu.util.JsonUtil;
import org.apache.commons.fileupload.FileItem;
import org.apache.commons.fileupload.disk.DiskFileItemFactory;
import org.apache.commons.fileupload.servlet.ServletFileUpload;

import javax.servlet.annotation.MultipartConfig;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.File;
import java.io.IOException;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@MultipartConfig
@WebServlet(name = "FoodUploadServlet", urlPatterns = "/api/food/upload")
public class FoodUploadServlet extends HttpServlet {

    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        Integer uid = SessionUser.userId(req);
        if (uid == null || !"DONOR".equalsIgnoreCase(SessionUser.role(req))) {
            JsonUtil.writeJson(resp, 403, ApiResponse.fail("Donor access only"));
            return;
        }
        if (!ServletFileUpload.isMultipartContent(req)) {
            JsonUtil.writeJson(resp, 400, ApiResponse.fail("Multipart required"));
            return;
        }
        try {
            String dirPath = getServletContext().getRealPath("/uploads");
            if (dirPath == null) dirPath = System.getProperty("java.io.tmpdir") + "/annasetu-uploads";
            File dir = new File(dirPath);
            if (!dir.exists()) dir.mkdirs();

            ServletFileUpload upload = new ServletFileUpload(new DiskFileItemFactory());
            List<FileItem> items = upload.parseRequest(req);
            String savedName = null;
            for (FileItem it : items) {
                if (!it.isFormField() && it.getSize() > 0) {
                    String name = it.getName();
                    String ext = name != null && name.contains(".") ? name.substring(name.lastIndexOf('.')) : "";
                    savedName = UUID.randomUUID() + ext;
                    File out = new File(dir, savedName);
                    it.write(out);
                    break;
                }
            }
            if (savedName == null) {
                JsonUtil.writeJson(resp, 400, ApiResponse.fail("No file"));
                return;
            }
            String ctx = req.getContextPath();
            String url = ctx + "/uploads/" + savedName;
            Map<String, String> data = new HashMap<>();
            data.put("imagePath", url);
            JsonUtil.writeJson(resp, 200, ApiResponse.ok(data));
        } catch (Exception e) {
            JsonUtil.writeJson(resp, 500, ApiResponse.fail(e.getMessage()));
        }
    }
}
