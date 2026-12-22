// src/pages/Login.jsx
import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import ThemeToggle from "../components/ThemeToggle.jsx";
import logo from "../assets/Lumen.png";
import "./Auth.css";

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || "/";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      navigate(redirectTo, { replace: true });
    }
  }, [user, navigate, redirectTo]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    setSubmitting(true);
    try {
      await login({ email: email.trim(), password });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-page__topbar">
        <Link to="/" className="auth-page__brand">
          <img src={logo} alt="" className="auth-page__logo" />
          <span className="auth-page__brand-name">Lumen</span>
        </Link>
        <ThemeToggle />
      </div>

      <div className="auth-card">
        <p className="auth-card__eyebrow">Welcome Back</p>
        <h1 className="auth-card__title">Log in to Lumen</h1>
        <p className="auth-card__subtitle">
          Sign in to continue exploring talks and ideas worth spreading.
        </p>

        {error && <p className="auth-card__error">{error}</p>}

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <div className="auth-field">
            <label htmlFor="login-email" className="auth-field__label">
              Email
            </label>
            <input
              id="login-email"
              type="email"
              className="auth-field__input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
              required
            />
          </div>

          <div className="auth-field">
            <label htmlFor="login-password" className="auth-field__label">
              Password
            </label>
            <input
              id="login-password"
              type="password"
              className="auth-field__input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete="current-password"
              required
            />
          </div>

          <button type="submit" className="auth-submit" disabled={submitting}>
            {submitting ? "Logging in…" : "Log in"}
          </button>
        </form>

        <p className="auth-card__footer">
          New to Lumen?{" "}
          <Link to="/signup" className="auth-card__link">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
