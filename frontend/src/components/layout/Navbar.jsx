import { useEffect, useState } from "react";
import axios from "axios";
import { FaBars, FaBell } from "react-icons/fa";

const Navbar = ({ collapsed, setCollapsed, logout, refresh }) => {

    // ---------------- HEALTH STATE ----------------
    const [health, setHealth] = useState({
        threat_level: "Checking...",
        collector: "Checking...",
        database: "Checking..."
    });

    // ---------------- NOTIFICATION STATE ----------------
    const [notifications, setNotifications] = useState([]);
    const [unread, setUnread] = useState(0);
    const [open, setOpen] = useState(false);

    // ---------------- Format Time ---------------
    const formatTime = (timestamp) => {
        const date = new Date(timestamp + " UTC");

        return date.toLocaleString("en-IN", {
            timeZone: "Asia/Kolkata",
            day: "2-digit",
            month: "short",
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            hour12: true
        });
    };

    // ---------------- FETCH HEALTH ----------------
    const fetchHealth = async () => {
        try {
            const res = await axios.get("http://localhost:5000/api/system/health");

            setHealth({
                threat_level: res.data.threat_level,
                collector: res.data.collector,
                database: res.data.database
            });

        } catch (err) {
            console.error("Navbar health error:", err);
        }
    };

    // ---------------- FETCH NOTIFICATIONS ----------------
    const fetchNotifications = async () => {
        try {
            const res = await axios.get("http://localhost:5000/api/notifications");
            setNotifications(res.data);
        } catch (err) {
            console.error("Notification fetch error:", err);
        }
    };

    const fetchUnreadCount = async () => {
        try {
            const res = await axios.get("http://localhost:5000/api/notifications/unread-count");
            setUnread(res.data.unread);
        } catch (err) {
            console.error("Unread count error:", err);
        }
    };

    // ---------------- MARK AS READ ----------------
    const markAsRead = async (id) => {
        try {
            await axios.put(`http://localhost:5000/api/notifications/mark-read/${id}`);
            fetchNotifications();
            fetchUnreadCount();
        } catch (err) {
            console.error("Mark read error:", err);
        }
    };

    const markAllRead = async () => {
        try {
            await axios.put("http://localhost:5000/api/notifications/mark-all-read");
            fetchNotifications();
            fetchUnreadCount();
        } catch (err) {
            console.error("Mark all read error:", err);
        }
    };

    // ---------------- GLOBAL REFRESH HANDLER ----------------
    const handleRefresh = () => {
        fetchHealth();   // refresh navbar
        refresh();       // 🔥 trigger global refresh
    };

    // ---------------- EFFECTS ----------------
    useEffect(() => {
        fetchHealth();
        const interval = setInterval(fetchHealth, 5000);
        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        fetchNotifications();
        fetchUnreadCount();

        const interval = setInterval(() => {
            fetchNotifications();
            fetchUnreadCount();
        }, 5000);

        return () => clearInterval(interval);
    }, []);

    // ---------------- STATUS COLORS ----------------
    const getStatusClass = (status) => {
        if (status === "HIGH") return "status-red";
        if (status === "Online" || status === "Connected") return "status-green";
        if (status === "Inactive") return "status-yellow";
        return "status-red";
    };

    // ---------------- UI ----------------
    return (
        <div className="navbar">

            {/* Sidebar Toggle */}
            <FaBars
                style={{ cursor: "pointer" }}
                onClick={() => setCollapsed(prev => !prev)}
            />

            <strong>Firewall Security Dashboard</strong>

            <div className="nav-right">

                {/* SYSTEM STATUS */}
                <div>
                    Threat Level:
                    <span className={getStatusClass(health.threat_level)}>
                        {" "}{health.threat_level}
                    </span>
                </div>

                <div>
                    Collector:
                    <span className={getStatusClass(health.collector)}>
                        {" "}{health.collector}
                    </span>
                </div>

                <div>
                    DB:
                    <span className={getStatusClass(health.database)}>
                        {" "}{health.database}
                    </span>
                </div>

                {/* 🔔 NOTIFICATION BELL */}
                <div className="notification-wrapper">

                    <div className="bell" onClick={() => setOpen(!open)}>
                        <FaBell size={18} />

                        {unread > 0 && (
                            <span className="badge">{unread}</span>
                        )}
                    </div>

                    {open && (
                        <div className="notification-dropdown">

                            <div className="notification-header">
                                Notifications
                                <button onClick={markAllRead}>Mark all</button>
                            </div>

                            <div className="notification-list">
                                {notifications.length === 0 ? (
                                    <p style={{ padding: "10px" }}>No notifications</p>
                                ) : (
                                    notifications.map((n) => (
                                        <div
                                            key={n.id}
                                            className={`notification-item ${n.is_read ? "read" : "unread"}`}
                                            onClick={() => markAsRead(n.id)}
                                        >
                                            <div className="message">{n.message}</div>
                                            <div className="time">{formatTime(n.created_at)}</div>
                                        </div>
                                    ))
                                )}
                            </div>

                        </div>
                    )}

                </div>

                {/* 🔄 REFRESH */}
                <button onClick={handleRefresh}>
                    Refresh
                </button>

                {/* LOGOUT */}
                <button
                    style={{
                        marginLeft: "10px",
                        background: "#ef4444",
                        color: "white"
                    }}
                    onClick={logout}
                >
                    Logout
                </button>

            </div>

        </div>
    );
};

export default Navbar;