import { useState } from "react";
import { API_ENDPOINTS } from "../config/api";

/**
 * Custom hook for authentication logic
 */
export function useAuth() {
  const [authMode, setAuthMode] = useState("login"); // "login" | "signup"
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [verifyPassword, setVerifyPassword] = useState("");
  const [authMessage, setAuthMessage] = useState(null); // { type: "success" | "error", text: "" }
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);

  const clearAuthForm = () => {
    setName("");
    setEmail("");
    setPassword("");
    setVerifyPassword("");
    setAuthMessage(null);
  };

  const showAuthMessage = (type, text) => {
    setAuthMessage({ type, text });
  };

  const handleLogin = async (e) => {
    e?.preventDefault();
    setAuthMessage(null);
    if (!email.trim()) {
      showAuthMessage("error", "Please enter your email.");
      return;
    }
    if (!password) {
      showAuthMessage("error", "Please enter your password.");
      return;
    }
    try {
      const response = await fetch(API_ENDPOINTS.AUTH.LOGIN, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = await response.json();
      if (data.token) {
        clearAuthForm();
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));
        setUser(data.user);
        setIsLoggedIn(true);
        return { success: true, token: data.token, user: data.user };
      } else {
        showAuthMessage("error", data || "Invalid email or password.");
        setPassword("");
        return { success: false };
      }
    } catch (err) {
      showAuthMessage("error", "Something went wrong. Please try again.");
      setPassword("");
      return { success: false };
    }
  };

  const handleSignUp = async (e) => {
    e?.preventDefault();
    setAuthMessage(null);
    if (!name.trim()) {
      showAuthMessage("error", "Please enter your name.");
      return;
    }
    if (!email.trim()) {
      showAuthMessage("error", "Please enter your email.");
      return;
    }
    if (!password) {
      showAuthMessage("error", "Please enter a password.");
      return;
    }
    if (password !== verifyPassword) {
      showAuthMessage("error", "Passwords do not match.");
      setVerifyPassword("");
      return;
    }
    if (password.length < 6) {
      showAuthMessage("error", "Password must be at least 6 characters.");
      return;
    }
    try {
      const response = await fetch(API_ENDPOINTS.AUTH.REGISTER, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          password,
        }),
      });
      const data = await response.json();
      if (data.token) {
        clearAuthForm();
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));
        setUser(data.user);
        setIsLoggedIn(true);
        return { success: true, token: data.token, user: data.user };
      } else {
        showAuthMessage("error", data || "Registration failed.");
        clearAuthForm();
        return { success: false };
      }
    } catch (err) {
      showAuthMessage("error", "Something went wrong. Please try again.");
      clearAuthForm();
      return { success: false };
    }
  };

  const handleLogout = async () => {
    const { clearAll } = await import("../db");
    await clearAll();
    localStorage.clear();
    setIsLoggedIn(false);
    setUser(null);
  };

  const checkPersistence = () => {
    const savedUser = localStorage.getItem("user");
    const token = localStorage.getItem("token");
    if (savedUser && token) {
      setUser(JSON.parse(savedUser));
      setIsLoggedIn(true);
      return token;
    }
    return null;
  };

  return {
    authMode,
    setAuthMode,
    name,
    setName,
    email,
    setEmail,
    password,
    setPassword,
    verifyPassword,
    setVerifyPassword,
    authMessage,
    setAuthMessage,
    isLoggedIn,
    setIsLoggedIn,
    user,
    setUser,
    handleLogin,
    handleSignUp,
    handleLogout,
    clearAuthForm,
    showAuthMessage,
    checkPersistence,
  };
}
