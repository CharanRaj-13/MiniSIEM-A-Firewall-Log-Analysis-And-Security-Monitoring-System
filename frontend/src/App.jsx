import { useState, useEffect } from "react";
import { Routes, Route, Navigate } from "react-router-dom";

import "./styles/theme.css";

import Sidebar from "./components/layout/Sidebar";
import Navbar from "./components/layout/Navbar";

import Dashboard from "./pages/Dashboard";
import SystemHealth from "./pages/SystemHealth";
import Events from "./pages/Events";
import Analytics from "./pages/Analytics";
import Settings from "./pages/Settings";

import Login from "./pages/auth/Login";
import Signup from "./pages/auth/Signup";

// 🔔 Notifications
import { initAlertListener } from "./utils/alertListener";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

function App() {

  const [token, setToken] = useState(sessionStorage.getItem("token"));
  const [collapsed, setCollapsed] = useState(false);

  // 🔥 GLOBAL REFRESH STATE
  const [refreshKey, setRefreshKey] = useState(0);

  // ---------- Logout ----------
  const logout = () => {
    sessionStorage.removeItem("token");
    setToken(null);
  };

  // ---------- Notifications ----------
  useEffect(() => {
    if (token) {
      Notification.requestPermission();
      initAlertListener();
    }
  }, [token]);

  return (
    <>
      {/* 🔔 Toast */}
      <ToastContainer
        position="top-right"
        autoClose={4000}
        limit={1}
        newestOnTop
        closeOnClick
        pauseOnHover
        draggable
        theme="dark"
      />

      <Routes>

        {/* ================= PUBLIC ROUTES ================= */}

        <Route
          path="/login"
          element={
            token ? <Navigate to="/" /> : <Login setToken={setToken} />
          }
        />

        <Route
          path="/signup"
          element={
            token ? <Navigate to="/" /> : <Signup />
          }
        />

        {/* ================= PROTECTED ROUTES ================= */}

        <Route
          path="/*"
          element={
            token ? (
              <div className={`app-layout ${collapsed ? "collapsed" : ""}`}>

                <Sidebar collapsed={collapsed} />

                <div className="main-wrapper">

                  {/* 🔄 NAVBAR WITH GLOBAL REFRESH */}
                  <Navbar
                    collapsed={collapsed}
                    setCollapsed={setCollapsed}
                    logout={logout}
                    refresh={() => setRefreshKey(prev => prev + 1)}
                  />

                  <Routes>

                    {/* 🔥 PASS refreshKey TO ALL PAGES */}
                    <Route
                      path="/"
                      element={<Dashboard token={token} refreshKey={refreshKey} />}
                    />

                    <Route
                      path="/health"
                      element={<SystemHealth token={token} refreshKey={refreshKey} />}
                    />

                    <Route
                      path="/events"
                      element={<Events token={token} refreshKey={refreshKey} />}
                    />

                    <Route
                      path="/analytics"
                      element={<Analytics token={token} refreshKey={refreshKey} />}
                    />

                    <Route
                      path="/settings"
                      element={<Settings token={token} refreshKey={refreshKey} />}
                    />

                    <Route path="*" element={<Navigate to="/" />} />

                  </Routes>

                </div>

              </div>
            ) : (
              <Navigate to="/login" />
            )
          }
        />

      </Routes>
    </>
  );
}

export default App;