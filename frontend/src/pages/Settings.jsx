import { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";

function Settings({ token }) {

    const [settings, setSettings] = useState(null);
    const [remainingTime, setRemainingTime] = useState("");

    // -------------------------
    // FETCH SETTINGS
    // -------------------------
    const fetchSettings = async () => {
        try {
            const res = await axios.get("http://127.0.0.1:5000/api/settings", {
                headers: { Authorization: `Bearer ${token}` }
            });
            setSettings(res.data);
        } catch (err) {
            console.error("Fetch settings error:", err);
        }
    };

    useEffect(() => {
        fetchSettings();
    }, []);

    // -------------------------
    // HANDLE CHANGE
    // -------------------------
    const handleChange = (key, value) => {
        setSettings(prev => ({
            ...prev,
            [key]: value
        }));
    };

    // -------------------------
    // SAVE SETTINGS
    // -------------------------
    const saveSettings = async () => {
        try {
            await axios.put(
                "http://127.0.0.1:5000/api/settings",
                settings,
                {
                    headers: { Authorization: `Bearer ${token}` }
                }
            );

            toast.success("Settings updated successfully");

        } catch (err) {
            console.error("Save error:", err);
            toast.error("Failed to update settings");
        }
    };

    // -------------------------
    // SESSION TIMER
    // -------------------------
    useEffect(() => {
        if (!settings) return;

        const loginTime = Date.now();
        const expiryTime = loginTime + settings.session_timeout * 60 * 1000;

        const interval = setInterval(() => {

            const now = Date.now();
            const diff = expiryTime - now;

            if (diff <= 0) {
                setRemainingTime("Session Expired");
                clearInterval(interval);
                sessionStorage.removeItem("token");
                window.location.href = "/";
                return;
            }

            const hours = Math.floor(diff / 3600000);
            const minutes = Math.floor((diff % 3600000) / 60000);
            const seconds = Math.floor((diff % 60000) / 1000);

            const format = (n) => n.toString().padStart(2, "0");

            let timeString = "";
            if (hours > 0) timeString += `${hours}h `;
            timeString += `${format(minutes)}m ${format(seconds)}s`;

            setRemainingTime(timeString);

        }, 1000);

        return () => clearInterval(interval);

    }, [settings]);

    if (!settings) return <div>Loading...</div>;

    return (
        <div className="settings-container">

            <h2 className="settings-title">Security Control Panel</h2>

            <div className="settings-grid">

                {/* ALERT CONTROL */}
                <div className="settings-card">
                    <h3>Alert Control</h3>

                    <div className="setting-row">
                        <span style={{ color: "#ef4444" }}>High Severity</span>
                        <label className="switch">
                            <input
                                type="checkbox"
                                checked={settings.alert_high}
                                onChange={(e) =>
                                    handleChange("alert_high", e.target.checked ? 1 : 0)
                                }
                            />
                            <span className="slider"></span>
                        </label>
                    </div>

                    <div className="setting-row">
                        <span style={{ color: "#f59e0b" }}>Medium Severity</span>
                        <label className="switch">
                            <input
                                type="checkbox"
                                checked={settings.alert_medium}
                                onChange={(e) =>
                                    handleChange("alert_medium", e.target.checked ? 1 : 0)
                                }
                            />
                            <span className="slider"></span>
                        </label>
                    </div>

                    <div className="setting-row">
                        <span style={{ color: "#22c55e" }}>Low Severity</span>
                        <label className="switch">
                            <input
                                type="checkbox"
                                checked={settings.alert_low}
                                onChange={(e) =>
                                    handleChange("alert_low", e.target.checked ? 1 : 0)
                                }
                            />
                            <span className="slider"></span>
                        </label>
                    </div>
                </div>

                {/* EMAIL SETTINGS */}
                <div className="settings-card">
                    <h3>Email Alerts</h3>

                    <div className="setting-row">
                        <span>Enable Email</span>
                        <label className="switch">
                            <input
                                type="checkbox"
                                checked={settings.email_enabled}
                                onChange={(e) =>
                                    handleChange("email_enabled", e.target.checked ? 1 : 0)
                                }
                            />
                            <span className="slider"></span>
                        </label>
                    </div>

                    <div className="setting-row">
                        <span>Severity</span>
                        <select
                            value={settings.email_severity}
                            onChange={(e) =>
                                handleChange("email_severity", e.target.value)
                            }
                        >
                            <option value="HIGH">HIGH</option>
                            <option value="MEDIUM">HIGH + MEDIUM</option>
                        </select>
                    </div>

                    <div className="setting-row">
                        <span>Cooldown (sec)</span>
                        <input
                            type="number"
                            value={settings.email_cooldown}
                            onChange={(e) =>
                                handleChange("email_cooldown", Number(e.target.value))
                            }
                        />
                    </div>
                </div>

                {/* NOTIFICATIONS */}
                <div className="settings-card">
                    <h3>Notifications</h3>

                    <div className="setting-row">
                        <span>Sound Alerts</span>
                        <label className="switch">
                            <input
                                type="checkbox"
                                checked={settings.sound_enabled}
                                onChange={(e) =>
                                    handleChange("sound_enabled", e.target.checked ? 1 : 0)
                                }
                            />
                            <span className="slider"></span>
                        </label>
                    </div>

                    <div className="setting-row">
                        <span>Browser Notifications</span>
                        <label className="switch">
                            <input
                                type="checkbox"
                                checked={settings.browser_notifications}
                                onChange={(e) =>
                                    handleChange("browser_notifications", e.target.checked ? 1 : 0)
                                }
                            />
                            <span className="slider"></span>
                        </label>
                    </div>
                </div>

                {/* SECURITY */}
                <div className="settings-card">
                    <h3>Session Status</h3>

                    <div className="setting-row">
                        <span>Remaining Time</span>
                        <span style={{ color: "#22c55e", fontWeight: "bold" }}>
                            {remainingTime}
                        </span>
                    </div>
                </div>

            </div>

            <button className="save-btn" onClick={saveSettings}>
                Save Settings
            </button>

        </div>
    );
}

export default Settings;