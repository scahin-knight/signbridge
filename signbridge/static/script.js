async function postJson(url, data) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = json && json.error ? json.error : `Request failed (${res.status})`;
    throw new Error(msg);
  }
  return json;
}

function setMsg(el, msg, kind) {
  if (!el) return;
  el.textContent = msg || "";
  el.style.color = kind === "error" ? "var(--danger)" : "var(--muted)";
}

async function wireAuth() {
  const loginForm = document.getElementById("loginForm");
  const registerForm = document.getElementById("registerForm");
  const loginMsg = document.getElementById("loginMsg");
  const registerMsg = document.getElementById("registerMsg");

  if (loginForm) {
    loginForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      setMsg(loginMsg, "Signing in...");
      const fd = new FormData(loginForm);
      try {
        const json = await postJson("/login", {
          email: fd.get("email"),
          password: fd.get("password"),
        });
        window.location.href = json.redirect || "/practice";
      } catch (err) {
        setMsg(loginMsg, err.message, "error");
      }
    });
  }

  if (registerForm) {
    registerForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      setMsg(registerMsg, "Creating account...");
      const fd = new FormData(registerForm);
      try {
        const json = await postJson("/register", {
          username: fd.get("username"),
          email: fd.get("email"),
          password: fd.get("password"),
        });
        window.location.href = json.redirect || "/practice";
      } catch (err) {
        setMsg(registerMsg, err.message, "error");
      }
    });
  }
}

wireAuth();

