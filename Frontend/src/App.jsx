// src/App.jsx
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { useEffect } from "react";
import Home from "./pages/Home.jsx";
import TalkDetail from "./pages/TalkDetail.jsx";
import Explore from "./pages/Explore.jsx";
import SearchResults from "./pages/SearchResults.jsx"; // NEW
import Login from "./pages/Login.jsx";
import Signup from "./pages/Signup.jsx";
import SavedTalks from "./pages/SavedTalks.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import "./App.css";


function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <ScrollToTop />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/talk/:videoId" element={<TalkDetail />} />
          <Route path="/explore" element={<Explore />} />
          <Route path="/search" element={<SearchResults />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/saved" element={<SavedTalks />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}