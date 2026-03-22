import { Doughnut } from "react-chartjs-2";
import {
    Chart as ChartJS,
    ArcElement,
    Tooltip,
    Legend
} from "chart.js";

ChartJS.register(ArcElement, Tooltip, Legend);

const SeverityChart = ({ data = [] }) => {

    // Prevent crash if API hasn't returned yet
    const labels = data.length ? data.map(item => item.severity) : [];
    const values = data.length ? data.map(item => item.count) : [];

    const chartData = {
        labels: labels,
        datasets: [
            {
                data: values,
                backgroundColor: [
                    "#EF4444", // HIGH
                    "#F59E0B", // MEDIUM
                    "#10B981"  // LOW
                ],
                borderWidth: 1
            }
        ]
    };

    return (
        <div style={{ width: "100%", height: "300px" }}>
            <Doughnut
                data={chartData}
                options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            labels: {
                                color: "#E5E7EB"
                            }
                        }
                    }
                }}
            />
        </div>
    );
};

export default SeverityChart;