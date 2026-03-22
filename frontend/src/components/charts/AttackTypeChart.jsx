import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    Tooltip,
    ResponsiveContainer,
    CartesianGrid
} from "recharts";

const formatLabel = (label = "") => {
    return label
        .replaceAll("_", " ")
        .toLowerCase()
        .replace(/\b\w/g, c => c.toUpperCase());
};

const AttackTypeChart = ({ data = [] }) => {

    const formattedData = data.length
        ? data.map(item => ({
            ...item,
            attack_type: formatLabel(item.attack_type)
        }))
        : [];

    return (
        <div style={{ width: "100%", height: "260px" }}>
            <ResponsiveContainer width="100%" height="100%">
                <BarChart
                    data={formattedData}
                    barCategoryGap={"25%"}
                    margin={{ top: 10, right: 20, left: 0, bottom: 10 }}
                >
                    <CartesianGrid stroke="#1F2937" vertical={false} />

                    <XAxis
                        dataKey="attack_type"
                        stroke="#9CA3AF"
                        tick={{ fontSize: 12 }}
                    />

                    <YAxis
                        stroke="#9CA3AF"
                        tick={{ fontSize: 12 }}
                    />

                    <Tooltip
                        contentStyle={{
                            backgroundColor: "#111827",
                            border: "1px solid #1F2937",
                            borderRadius: "8px"
                        }}
                    />

                    <Bar
                        dataKey="count"
                        fill="#3B82F6"
                        radius={[6, 6, 0, 0]}
                    />
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
};

export default AttackTypeChart;