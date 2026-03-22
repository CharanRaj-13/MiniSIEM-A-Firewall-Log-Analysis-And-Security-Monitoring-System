import React from "react";
import "../styles/analytics.css";
import TopAttackers from "../components/AnalyticsPage/TopAttackers";
import PortsChart from "../components/AnalyticsPage/PortsChart";
import ProtocolChart from "../components/AnalyticsPage/ProtocolCharts";
import AttackTypesChart from "../components/AnalyticsPage/AttackTypesChart";
import AttackTrendChart from "../components/AnalyticsPage/AttackTrendChart";
import AttackHeatmap from "../components/AnalyticsPage/AttackHeatmap";
import AttackGrowth from "../components/AnalyticsPage/AttackGrowth";
import AttackVelocity from "../components/AnalyticsPage/AttackVelocity";
import IPReputation from "../components/AnalyticsPage/IPReputation";
import AttackerPersistence from "../components/AnalyticsPage/AttackerPersistence";
import IPIntelligence from "../components/AnalyticsPage/IPIntelligence";
import ServiceExposure from "../components/AnalyticsPage/ServiceExposure";
import AttackCorrelation from "../components/AnalyticsPage/AttackCorrelation";
import AnomalyDetection from "../components/AnalyticsPage/AnomalyDetection";
import LiveThreatFeed from "../components/AnalyticsPage/LiveThreatFeed";
import AttackDuration from "../components/AnalyticsPage/AttackIntensity";
import AttackIntensity from "../components/AnalyticsPage/AttackIntensity";


const Analytics = () => {
    return (
        <div className="analytics-page">

            <h1 className="analytics-title">Security Analytics</h1>

            {/* Threat Intelligence */}
            <section className="analytics-section">
                <h2>Threat Intelligence</h2>

                <div className="analytics-grid">

                    <div className="analytics-card">
                        <TopAttackers />
                    </div>

                    <div className="analytics-card">
                        <IPReputation />
                    </div>

                    <div className="analytics-card">
                        <AttackerPersistence />
                    </div>

                    <div className="analytics-card">
                        <IPIntelligence />
                    </div>

                </div>
            </section>


            {/* Network Exposure */}
            <section className="analytics-section">
                <h2>Network Exposure</h2>

                <div className="analytics-grid">

                    <div className="analytics-card">
                        <PortsChart />
                    </div>

                    <div className="analytics-card">
                        <ProtocolChart />
                    </div>

                    <div className="analytics-card">
                        <ServiceExposure />
                    </div>

                </div>
            </section>


            {/* Temporal Analysis */}
            <section className="analytics-section">

                <h2>Temporal Analysis</h2>

                {/* First Row — Full Width */}
                <div className="temporal-row-full">

                    <div className="analytics-card">
                        <AttackTrendChart />
                    </div>

                </div>

                {/* Second Row — 3 Cards */}
                <div className="temporal-row-grid">

                    <div className="analytics-card">
                        <AttackGrowth />
                    </div>

                    <div className="analytics-card">
                        <AttackHeatmap />
                    </div>

                    <div className="analytics-card">
                        <AttackVelocity />
                    </div>

                </div>

            </section>


            {/* Attack Behavior */}
            <section className="analytics-section">
                <h2>Attack Behavior</h2>

                <div className="analytics-grid">

                    <div className="analytics-card">
                        <AttackTypesChart />
                    </div>

                    <div className="analytics-card">
                        <AttackIntensity />
                    </div>

                    <div className="analytics-card">
                        <AttackCorrelation />
                    </div>

                </div>
            </section>


            {/* Security Monitoring */}
            <section className="analytics-section">
                <h2>Security Monitoring</h2>

                <div className="analytics-grid">

                    <div className="analytics-card anomaly">
                        <AnomalyDetection />
                    </div>

                    <div className="analytics-card">
                        <LiveThreatFeed />
                    </div>

                </div>
            </section>

        </div>
    );
};

export default Analytics;