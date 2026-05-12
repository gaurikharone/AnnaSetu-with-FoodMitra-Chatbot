<%@ page contentType="text/html;charset=UTF-8" language="java" %>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <title>AnnaSetu — Register (JSP)</title>
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css"/>
  <style>
    body { font-family: system-ui, sans-serif; background: #F1F8E9; margin: 0; padding: 2rem; }
    .card { max-width: 480px; margin: 0 auto; background: #fff; padding: 2rem; border-radius: 16px; box-shadow: 0 8px 24px rgba(46,125,50,.12); }
    h1 { color: #2E7D32; }
    label { display: block; margin-top: 1rem; font-weight: 600; color: #33691E; }
    input, select { width: 100%; padding: 0.6rem; margin-top: 0.25rem; border-radius: 8px; border: 1px solid #A5D6A7; box-sizing: border-box; }
    button { margin-top: 1.5rem; width: 100%; padding: 0.75rem; border: none; border-radius: 999px; background: #2E7D32; color: #fff; font-weight: 700; cursor: pointer; }
    .hint { font-size: 0.9rem; color: #558b2f; }
  </style>
</head>
<body>
<div class="card">
  <h1><i class="fa-solid fa-user-plus"></i> Register</h1>
  <p class="hint">This page demonstrates the JSP → JSON API pattern. The React <strong>Register</strong> page is recommended for daily use.</p>
  <form id="regForm">
    <label>Full Name</label>
    <input name="name" required/>
    <label>Email</label>
    <input type="email" name="email" required/>
    <label>Password</label>
    <input type="password" name="password" required/>
    <label>Confirm Password</label>
    <input type="password" name="confirmPassword" required/>
    <label>Phone</label>
    <input name="phone"/>
    <label>Role</label>
    <select name="role" id="roleSel">
      <option value="DONOR">Donor</option>
      <option value="NGO">NGO</option>
    </select>
    <div id="subWrap">
      <label>Donor type</label>
      <select name="donorSubtype">
        <option value="WEDDING">Wedding</option>
        <option value="CATERER">Caterer</option>
        <option value="RESTAURANT">Restaurant</option>
      </select>
    </div>
    <p id="msg" style="color:#c62828;margin-top:1rem;"></p>
    <button type="submit">Register</button>
  </form>
</div>
<script>
  document.getElementById('roleSel').addEventListener('change', function() {
    document.getElementById('subWrap').style.display = this.value === 'DONOR' ? 'block' : 'none';
  });
  document.getElementById('regForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    const fd = new FormData(this);
    const body = Object.fromEntries(fd.entries());
    if (body.role !== 'DONOR') delete body.donorSubtype;
    const msg = document.getElementById('msg');
    msg.textContent = '';
    try {
      const r = await fetch('<%= request.getContextPath() %>/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify(body)
      });
      const j = await r.json();
      if (!j.success) { msg.textContent = j.message || 'Error'; return; }
      window.location.href = '<%= request.getContextPath() %>/login.jsp';
    } catch (err) {
      msg.textContent = err.message;
    }
  });
</script>
</body>
</html>
