<%@ page contentType="text/html;charset=UTF-8" language="java" %>
<%
  String name = (String) session.getAttribute("userName");
  if (name == null) name = "Admin";
%>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <title>Admin — AnnaSetu</title>
  <style>
    body { font-family: system-ui, sans-serif; background: #F1F8E9; padding: 2rem; }
    .card { max-width: 560px; margin: 0 auto; background: #fff; padding: 2rem; border-radius: 16px; box-shadow: 0 8px 24px rgba(46,125,50,.12); }
    a { color: #2E7D32; font-weight: 600; }
  </style>
</head>
<body>
<div class="card">
  <h1 style="color:#2E7D32">Admin — <%= name %></h1>
  <p>Open the React admin console for full management.</p>
  <p><a href="http://localhost:5173/admin">Open React Admin</a></p>
</div>
</body>
</html>
