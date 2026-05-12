<%@ page contentType="text/html;charset=UTF-8" language="java" %>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <title>AnnaSetu — Login (JSP)</title>
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css"/>
  <style>
    body { font-family: system-ui, sans-serif; background: #F1F8E9; margin: 0; padding: 2rem; }
    .card { max-width: 420px; margin: 0 auto; background: #fff; padding: 2rem; border-radius: 16px; box-shadow: 0 8px 24px rgba(46,125,50,.12); }
    h1 { color: #2E7D32; }
    label { display: block; margin-top: 1rem; font-weight: 600; color: #33691E; }
    input, select { width: 100%; padding: 0.6rem; margin-top: 0.25rem; border-radius: 8px; border: 1px solid #A5D6A7; box-sizing: border-box; }
    button { margin-top: 1.5rem; width: 100%; padding: 0.75rem; border: none; border-radius: 999px; background: #2E7D32; color: #fff; font-weight: 700; cursor: pointer; }
    .err { color: #c62828; margin-top: 1rem; }
    .hint { font-size: 0.9rem; color: #558b2f; margin-top: 1rem; }
  </style>
</head>
<body>
<div class="card">
  <h1><i class="fa-solid fa-bridge"></i> AnnaSetu Login</h1>
  <p class="hint">JSP form → Servlet → Session → dashboard (assignment flow). React app is the primary UI.</p>
  <% if (request.getAttribute("error") != null) { %>
    <p class="err"><%= request.getAttribute("error") %></p>
  <% } %>
  <form method="post" action="<%= request.getContextPath() %>/api/login">
    <input type="hidden" name="fromJsp" value="1"/>
    <label>Email</label>
    <input type="email" name="email" required/>
    <label>Password</label>
    <input type="password" name="password" required/>
    <label>Role</label>
    <select name="role" required>
      <option value="DONOR">Donor</option>
      <option value="NGO">NGO</option>
      <option value="ADMIN">Admin</option>
    </select>
    <button type="submit"><i class="fa-solid fa-right-to-bracket"></i> Login</button>
  </form>
</div>
</body>
</html>
