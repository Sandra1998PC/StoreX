
import React from "react";

import {
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip
} from "recharts";

const SalesOverviewChart = ({ salesData = [] }) => {

    const formatCurrency = (value) => {
        return new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }).format(value || 0);
    };

    const formatAxisValue = (value) => {
        if (value >= 100000) {
            return `₹${(value / 100000).toFixed(1)}L`;
        }

        if (value >= 1000) {
            return `₹${(value / 1000).toFixed(0)}K`;
        }

        return `₹${value}`;
    };

    // Prepare chart data
    const chartData = salesData.map((item) => ({
        ...item,
        label: `${item.month} ${item.year}`
    }));

    return (
        <div className="card dashboard-content-card mb-4">

            <div className="card-body">

                <div className="dashboard-section-heading mb-4">
                    <div>
                        <h5>Financial Year Sales Overview</h5>
                        <p>Monthly sales performance</p>
                    </div>
                </div>

                {chartData.length > 0 ? (

                    <div className="dashboard-chart-container">

                        <ResponsiveContainer width="100%" height={320}>

                            <BarChart
                                data={chartData}
                                margin={{
                                    top: 10,
                                    right: 20,
                                    left: 10,
                                    bottom: 10
                                }}
                            >

                                <CartesianGrid
                                    strokeDasharray="3 3"
                                    vertical={false}
                                />

                                <XAxis
                                    dataKey="label"
                                    tick={{ fontSize: 12, fill: "#64756b" }}
                                    axisLine={{ stroke: "#dce7df" }}
                                    tickLine={false}
                                />

                                <YAxis
                                    tickFormatter={formatAxisValue}
                                    tick={{ fontSize: 12, fill: "#64756b" }}
                                    axisLine={false}
                                    tickLine={false}
                                    width={75}
                                />

                                <Tooltip
                                    formatter={(value) => [
                                        formatCurrency(value),
                                        "Sales"
                                    ]}
                                    labelFormatter={(label) => `Month: ${label}`}
                                    contentStyle={{
                                        borderRadius: "8px",
                                        border: "1px solid #dce9e1",
                                        fontSize: "13px"
                                    }}
                                />

                                <Bar
                                    dataKey="sales"
                                    name="Sales"
                                    fill="#28734e"
                                    radius={[5, 5, 0, 0]}
                                    maxBarSize={45}
                                />

                            </BarChart>

                        </ResponsiveContainer>

                    </div>

                ) : (

                    <div className="text-center text-muted py-5">
                        No sales data available for the selected period.
                    </div>

                )}

            </div>

        </div>
    );
};

export default SalesOverviewChart;
