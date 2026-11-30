// asset/login.js

document.addEventListener("DOMContentLoaded", () => {
  const loginForm = document.getElementById("loginForm");
  const usernameInput = document.getElementById("username");
  const passwordInput = document.getElementById("password");
  const passwordToggle = document.getElementById("passwordToggle");
  const loginMessage = document.getElementById("loginMessage");
  const forgotPassword = document.getElementById("forgotPassword");

  // ---------- Password visibility toggle ----------
  if (passwordToggle) {
    passwordToggle.addEventListener("click", () => {
      const isPassword = passwordInput.type === "password";
      passwordInput.type = isPassword ? "text" : "password";
      passwordToggle.innerHTML = isPassword
        ? '<i class="bi bi-eye-slash"></i>'
        : '<i class="bi bi-eye"></i>';
      passwordToggle.setAttribute(
        "aria-label",
        isPassword ? "Hide password" : "Show password",
      );
    });
  }

  // ---------- Message helper ----------
  function showLoginMessage(message, type) {
    loginMessage.textContent = message;
    loginMessage.className = `login-message show ${type}`;
  }

  function clearLoginMessage() {
    loginMessage.textContent = "";
    loginMessage.className = "login-message";
  }

  // ---------- Submit handler ----------
  if (loginForm) {
    loginForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      clearLoginMessage();

      const username = usernameInput.value.trim();
      const password = passwordInput.value.trim();

      if (!username || !password) {
        showLoginMessage("Please enter your username and password.", "error");
        return;
      }

      const submitButton = loginForm.querySelector(".login-button");
      const originalHTML = submitButton.innerHTML;

      // Loading state
      submitButton.disabled = true;
      submitButton.innerHTML = "<span>Signing in...</span>";

      try {
        const response = await fetch(`${window.API_BASE_URL}/auth/login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include", 
          body: JSON.stringify({ username, password }),
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          showLoginMessage(
            data.message || "Login failed. Please try again.",
            "error",
          );
          submitButton.disabled = false;
          submitButton.innerHTML = originalHTML;
          return;
        }

        // Save token + staff to localStorage
        localStorage.setItem("berekah_staff", JSON.stringify(data.staff));

        showLoginMessage("Login successful. Redirecting...", "success");
        setTimeout(() => {
          window.location.href = "controller.html";
        }, 600);
      } catch (error) {
        console.error("Login error:", error);
        showLoginMessage(
          "Cannot reach the server. Is the backend running?",
          "error",
        );
        submitButton.disabled = false;
        submitButton.innerHTML = originalHTML;
      }
    });
  }

  // ---------- Forgot password ----------
  if (forgotPassword) {
    forgotPassword.addEventListener("click", (event) => {
      event.preventDefault();
      showLoginMessage(
        "Please contact the hotel administrator to reset your password.",
        "error",
      );
      setTimeout(clearLoginMessage, 3000);
    });
  }
});
