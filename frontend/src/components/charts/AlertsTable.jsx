import { useEffect, useState } from "react";
import axios from "axios";

const AlertsTable = ({ token }) => {
    const authToken = token || localStorage.getItem("token");

    const [alerts, setAlerts] = useState([]);
    const [selectedAlert, setSelectedAlert] = useState(null);
    const [search, setSearch] = useState("");
    const [sortField, setSortField] = useState("created_at");
    const [sortOrder, setSortOrder] = useState("desc");

    const fetchAlerts = async () => {
        console.log("TOKEN:", token);

        try {

            const res = await axios.get(
                "http://localhost:5000/api/dashboard/recent-alerts",
                {
                    headers: { Authorization: `Bearer ${token}` }
                }
            );

            setAlerts(Array.isArray(res.data) ? res.data : []);

        } catch (err) {
            console.error("Alerts error:", err);
        }

    };

    useEffect(() => {

        fetchAlerts();

        const interval = setInterval(fetchAlerts, 5000);

        return () => clearInterval(interval);

    }, []);

    const getSeverityColor = (severity) => {

        if (severity === "HIGH") return "#ef4444";
        if (severity === "MEDIUM") return "#f59e0b";
        return "#22c55e";

    };

    const formatTime = (timestamp) => {

        const date = new Date(timestamp + "Z");

        return date.toLocaleTimeString("en-IN", {
            timeZone: "Asia/Kolkata",
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            hour12: true
        });

    };

    // Search / filter
    const filteredAlerts = alerts.filter(alert =>
        alert.src_ip?.toLowerCase().includes(search.toLowerCase()) ||
        alert.attack_type?.toLowerCase().includes(search.toLowerCase())
    );

    // Sorting
    const sortedAlerts = [...filteredAlerts].sort((a, b) => {

        if (sortField === "severity") {

            const priority = { HIGH: 3, MEDIUM: 2, LOW: 1 };

            return sortOrder === "desc"
                ? priority[b.severity] - priority[a.severity]
                : priority[a.severity] - priority[b.severity];

        }

        if (sortOrder === "desc") {
            return new Date(b.created_at) - new Date(a.created_at);
        }

        return new Date(a.created_at) - new Date(b.created_at);

    });

    return (

        <div>

            {/* Search + Sorting Controls */}

            <div style={{ marginBottom: "12px", display: "flex", gap: "10px" }}>

                <input
                    type="text"
                    placeholder="Search IP or attack type..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    style={{
                        padding: "6px",
                        borderRadius: "6px",
                        border: "1px solid #1f2937",
                        background: "#020617",
                        color: "#e2e8f0"
                    }}
                />

                <button onClick={() => setSortField("created_at")}>
                    Sort by Time
                </button>

                <button onClick={() => setSortField("severity")}>
                    Sort by Severity
                </button>

            </div>

            {/* Alerts Table */}

            <div style={{ overflowX: "auto" }}>

                <table style={{ width: "100%", borderCollapse: "collapse" }}>

                    <thead>
                        <tr style={{ borderBottom: "1px solid #1f2937" }}>
                            <th>Time</th>
                            <th>Source IP</th>
                            <th>Attack Type</th>
                            <th>Severity</th>
                            <th>Status</th>
                        </tr>
                    </thead>

                    <tbody>

                        {sortedAlerts.map((alert, index) => (

                            <tr
                                key={index}
                                onClick={() => setSelectedAlert(alert)}
                                style={{
                                    borderBottom: "1px solid #1f2937",
                                    cursor: "pointer"
                                }}
                            >

                                <td>{formatTime(alert.created_at)}</td>

                                <td>{alert.src_ip}</td>

                                <td>{alert.attack_type}</td>

                                <td style={{ color: getSeverityColor(alert.severity) }}>
                                    {alert.severity}
                                </td>

                                <td>{alert.status}</td>

                            </tr>

                        ))}

                    </tbody>

                </table>

            </div>

            {/* Alert Details Panel */}

            {selectedAlert && (

                <div
                    style={{
                        marginTop: "20px",
                        padding: "16px",
                        background: "#020617",
                        border: "1px solid #1f2937",
                        borderRadius: "8px"
                    }}
                >

                    <h3 style={{ marginBottom: "12px" }}>Alert Details</h3>

                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>

                        <p><b>Alert ID:</b> {selectedAlert.id}</p>
                        <p><b>Event ID:</b> {selectedAlert.event_id}</p>

                        <p><b>Source IP:</b> {selectedAlert.src_ip}</p>
                        <p><b>Attack Type:</b> {selectedAlert.attack_type}</p>

                        <p><b>Severity:</b> {selectedAlert.severity}</p>
                        <p><b>Status:</b> {selectedAlert.status}</p>

                        <p><b>Created At:</b> {formatTime(selectedAlert.created_at)}</p>

                        <p><b>Acknowledged By:</b> {selectedAlert.acknowledged_by || "—"}</p>
                        <p><b>Acknowledged At:</b> {selectedAlert.acknowledged_at || "—"}</p>

                        <p><b>Resolved By:</b> {selectedAlert.resolved_by || "—"}</p>
                        <p><b>Resolved At:</b> {selectedAlert.resolved_at || "—"}</p>

                    </div>

                    <button
                        onClick={() => setSelectedAlert(null)}
                        style={{
                            marginTop: "14px",
                            padding: "6px 12px",
                            background: "#ef4444",
                            border: "none",
                            borderRadius: "6px",
                            color: "white",
                            cursor: "pointer"
                        }}
                    >
                        Close
                    </button>

                </div>

            )}

        </div>

    );

};

export default AlertsTable;
