// src/pages/SavedTalks.jsx
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { getSavedTalks } from "../api/saved.js";
import TalkCard from "../components/TalkCard.jsx";
import TalkCardSkeleton from "../components/TalkCardSkeleton.jsx";
import ThemeToggle from "../components/ThemeToggle.jsx";
import "./SavedTalks.css";

export default function SavedTalks() {
  const { user, token, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [talks, setTalks] = useState([]);
  const [status, setStatus] = useState("loading");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/login", { replace: true, state: { from: "/saved" } });
    }
  }, [authLoading, user, navigate]);

  useEffect(() => {
    if (!token) return;
    setStatus("loading");
    getSavedTalks(token)
      .then(({ talks: saved }) => {
        setTalks(saved);
        setStatus("ready");
      })
      .catch((err) => {
        setErrorMsg(err.message);
        setStatus("error");
      });
  }, [token]);

  if (authLoading || !user) {
    return null;
  }

  return (
    <div className="saved-page">
      <div className="saved-page__topbar">
        <Link to="/" className="saved-page__back">
          ← Back to all talks
        </Link>
        <ThemeToggle />
      </div>

      <header className="saved-page__header">
        <p className="saved-page__eyebrow">{user.name}&apos;s Library</p>
        <h1 className="saved-page__title">Saved Talks</h1>
      </header>

      {status === "loading" && (
        <div className="grid">
          {Array.from({ length: 6 }).map((_, i) => (
            <TalkCardSkeleton key={i} />
          ))}
        </div>
      )}

      {status === "error" && (
        <p className="status status--error">
          Couldn&apos;t load saved talks: {errorMsg}
        </p>
      )}

      {status === "ready" && talks.length === 0 && (
        <div className="saved-page__empty">
          <p>You haven&apos;t saved any talks yet.</p>
          <Link to="/" className="saved-page__empty-link">
            Browse talks
          </Link>
        </div>
      )}

      {status === "ready" && talks.length > 0 && (
        <div className="grid">
          {talks.map((talk) => (
            <TalkCard key={talk.videoId} talk={talk} />
          ))}
        </div>
      )}
    </div>
  );
}
