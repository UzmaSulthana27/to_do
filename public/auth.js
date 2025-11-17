const API = "/api/auth";

async function postJSON(url, data) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  });
  return res.json();
}

function saveToken(token) {
  localStorage.setItem("token", token);
}

function redirectToDashboard() {
  window.location.href = "/";
}

// Login page
const loginForm = document.getElementById("loginForm");
if (loginForm) {
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;
    const msg = document.getElementById("msg");
    msg.textContent = "";

    const res = await postJSON(`${API}/login`, { email, password });
    if (res.token) {
      saveToken(res.token);
      redirectToDashboard();
    } else {
      msg.textContent = res.error || "Login failed";
    }
  });
}

// Signup page
const signupForm = document.getElementById("signupForm");
if (signupForm) {
  signupForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = document.getElementById("name").value;
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;
    const msg = document.getElementById("msg");
    msg.textContent = "";

    const res = await postJSON(`${API}/signup`, { name, email, password });
    if (res.token) {
      saveToken(res.token);
      redirectToDashboard();
    } else {
      msg.textContent = res.error || "Signup failed";
    }
  });
}
