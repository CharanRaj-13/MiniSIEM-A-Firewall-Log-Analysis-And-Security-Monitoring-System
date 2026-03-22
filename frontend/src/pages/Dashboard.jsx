import { useEffect, useState } from "react";
import AttackTimeline from "../components/charts/AttackTimeline";
import SeverityChart from "../components/charts/SeverityChart";
import AttackTypeChart from "../components/charts/AttackTypeChart";
import TopAttackersChart from "../components/charts/TopAttackersChart";
import AttackMap from "../components/charts/AttackMap";
import LiveEventFeed from "../components/charts/LiveEventFeed";
import AlertsTable from "../components/charts/AlertsTable";
import axios from "axios";

const Dashboard = () => {
    const token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VyX2lkIjoxLCJyb2xlIjoiYWRtaW4iLCJleHAiOjE3NzQyNDYwNDR9.kZnKQevgAFOvvvIeKnZ9AJg8V8Rg5DWBS9Roweg3J8A";

    const [timelineData, setTimelineData] = useState([]);
    const [summaryData, setSummaryData] = useState({
        total_events: 0,
        total_alerts: 0,
        high_severity_events: 0,
        medium_severity_events: 0,
        low_severity_events: 0,
        unique_attackers: 0,
        events_last_5: 0,
        open_alerts: 0
    });
    const [severityData, setSeverityData] = useState([]);
    const [attackTypeData, setAttackTypeData] = useState([]);

    // -----Timeline-----
    const fetchTimeline = async () => {
        try {
            const res = await axios.get("http://localhost:5000/api/dashboard/timeline", {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            setTimelineData(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    // -----Summary-----
    const fetchSummary = async () => {
        try {
            const res = await axios.get("http://localhost:5000/api/dashboard/summary", {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            setSummaryData(res.data);

        } catch (err) {
            console.error("Summary error:", err);
        }
    };

    // -----SeverityChart-----
    const fetchSeverity = async () => {
        try {
            const res = await axios.get(
                "http://localhost:5000/api/dashboard/severity-distribution",
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );
            setSeverityData(res.data);
        } catch (err) {
            console.error("Severity error:", err);
        }
    };

    // -----AttackType-----
    const fetchAttackTypes = async () => {
        try {
            const res = await axios.get(
                "http://localhost:5000/api/dashboard/attack-type-distribution",
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );
            setAttackTypeData(res.data);
        } catch (err) {
            console.error("Attack type error:", err);
        }
    };


    useEffect(() => {
        fetchTimeline();
        fetchSummary();
        fetchSeverity();
        fetchAttackTypes();

        const interval = setInterval(() => {
            fetchTimeline();
            fetchSummary();
            fetchSeverity();
            fetchAttackTypes();
        }, 5000);

        return () => clearInterval(interval);
    }, []);

    return (
        <div className="main">
            <div className="content-container">

                <div className="card">
                    <div className="summary-grid">


                        <div className="summary-card">
                            <h4>Total Events</h4>
                            <p>{summaryData.total_events}</p>
                        </div>


                        <div className="summary-card">
                            <h4>Total Alerts</h4>
                            <p>{summaryData.total_alerts}</p>
                        </div>


                        <div className="summary-card">
                            <h4>High Severity</h4>
                            <p style={{ color: "#EF4444" }}>
                                {summaryData.high_severity_events}
                            </p>
                        </div>



                        <div className="summary-card">
                            <h4>Medium Alerts</h4>
                            <p style={{ color: "#F59E0B" }}>
                                {summaryData.medium_severity_events}
                            </p>
                        </div>



                        <div className="summary-card">
                            <h4>Low Alerts</h4>
                            <p style={{ color: "#10B981" }}>
                                {summaryData.low_severity_events}
                            </p>



                        </div>

                        <div className="summary-card">
                            <h4>Unique Attackers</h4>
                            <p>{summaryData.unique_attackers}</p>
                        </div>



                        <div className="summary-card">
                            <h4>Events Last 5 Min</h4>
                            <p>{summaryData.events_last_5}</p>
                        </div>
                    </div>
                </div>



                <div className="card">
                    <h2 style={{ marginBottom: "25px" }}>Charts</h2>

                    <div className="charts-grid">

                        <div className="chart-card">
                            <h4>Attack Timeline</h4>
                            <AttackTimeline data={timelineData} />
                        </div>



                        <div className="chart-card">
                            <h4>Severity Distribution</h4>
                            <SeverityChart data={severityData} />
                        </div>




                        <div className="chart-card">
                            <h4>Attack Type Distribution</h4>
                            <AttackTypeChart data={attackTypeData} />
                        </div>




                        <div className="chart-card">
                            <TopAttackersChart token={token} />
                        </div>




                    </div>
                </div>

                <div className="card">
                    <h3>Attack Map</h3>
                    <AttackMap token={token} />
                </div>




                <div className="card">
                    <h3>Live Event Feed</h3>
                    <LiveEventFeed token={token} />
                </div>




                <div className="card">
                    <h3>Alerts Table</h3>
                    <AlertsTable token={token} />
                </div>




            </div>
        </div>
    );
};

export default Dashboard;