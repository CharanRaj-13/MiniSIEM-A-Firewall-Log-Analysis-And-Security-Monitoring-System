import { Doughnut, Line } from "react-chartjs-2";
import "../../utils/chartSetup";

const AttackTimeline = ({ data }) => {
    const formatTime = (timeStr) => {

        // create today's date with backend time
        const date = new Date(`1970-01-01T${timeStr}Z`);

        return date.toLocaleTimeString("en-IN", {
            timeZone: "Asia/Kolkata",
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            hour12: true
        });

    };
    const chartData = {
        labels: data?.map(item => formatTime(item.time)) || [],
        datasets: [
            {
                label: "Events",
                data: data?.map(item => item.count) || [],
                borderColor: "#3B82F6",
                backgroundColor: "rgba(59,130,246,0.2)",
                tension: 0.4,
                fill: true,
            },
        ],
    };

    const options = {
        responsive: true,
        // animation: {
        //     duration: 600
        // },
        plugins: {
            legend: {
                labels: {
                    color: "#E5E7EB",
                },
            },
        },
        scales: {
            x: {
                ticks: { color: "#9CA3AF" },
                grid: { color: "#1F2937" },
            },
            y: {
                ticks: { color: "#9CA3AF" },
                grid: { color: "#1F2937" },
            },
        },
    };

    return <Line data={chartData} options={options} />;
};

export default AttackTimeline;