
import React, { useState, useEffect, useCallback } from "react";
import { getDashboardOverviewAPI } from "../../services/allAPIs";
import "./Dashboard.css";
import SummaryCard from "./SummaryCard";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import SalesOverviewChart from "./SalesOverviewChart";
import RecentSales from "./RecentSales";
import TopSellingProducts from "./TopSellingProducts";
import StoreXLoader from "../../components/StoreXLoader";

const getFinancialYearDates = () => {
    const today = new Date();

    const currentYear =
        today.getMonth() >= 3
            ? today.getFullYear()
            : today.getFullYear() - 1;

    return {
        fromDate: `${currentYear}-04-01`,
        toDate: `${currentYear + 1}-03-31`
    };
};

const Dashboard = ({ reqHeader = {} }) => {

    const financialYear = getFinancialYearDates();

    const [fromDate, setFromDate] = useState(financialYear.fromDate);
    const [toDate, setToDate] = useState(financialYear.toDate);

    const [dashboardData, setDashboardData] = useState({
        summary: {
            todaySales: 0,
            monthlySales: 0
        },
        salesOverview: [],
        recentSales: [],
        topSellingProducts: []
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    // Fetch Dashboard Data
    const fetchDashboardData = useCallback(async (
        startDate = fromDate,
        endDate = toDate
    ) => {
        try {
            setLoading(true);
            setError("");

            const response = await getDashboardOverviewAPI(
                startDate,
                endDate,
                reqHeader
            );

            const result =
                response?.data?.data ??
                response?.data ??
                response;

            if (result?.success === false) {
                throw new Error(
                    result.message || "Failed to fetch dashboard data"
                );
            }

            setDashboardData({
                summary: result?.summary || {
                    todaySales: 0,
                    monthlySales: 0
                },
                salesOverview: result?.salesOverview || [],
                recentSales: result?.recentSales || [],
                topSellingProducts: result?.topSellingProducts || []
            });

        } catch (err) {
            console.error("Dashboard API Error:", err);

            setError(
                err.response?.data?.message ||
                err.message ||
                "Something went wrong while loading dashboard data."
            );

        } finally {
            setLoading(false);
        }
    }, [fromDate, toDate, reqHeader]);

    // Load Dashboard Data on Initial Render
    useEffect(() => {
        fetchDashboardData();
    }, []);

    // Generate Report
    const handleGenerateReport = () => {

        if (!fromDate || !toDate) {
            setError("Please select both From Date and To Date.");
            return;
        }

        if (new Date(fromDate) > new Date(toDate)) {
            setError("From Date cannot be later than To Date.");
            return;
        }

        fetchDashboardData(fromDate, toDate);
    };

    // Format Currency
    const formatCurrency = (amount) => {
        return new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }).format(amount || 0);
    };

    // Format Date
    const formatDate = (date) => {
        if (!date) return "-";

        return new Date(date).toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    };

    return (
        <div>
            {loading && ( <StoreXLoader/>)}
            <Navbar />
            <div className="dashboard-container">

                {/* Dashboard Heading */}
                <div className="dashboard-heading mb-4">
                    <div>
                        <h3>Dashboard</h3>
                        <p>Overview of your business performance</p>
                    </div>
                </div>

                {/* Financial Year Date Filter */}
                {/* <div className="card dashboard-filter-card mb-4">
                    <div className="card-body">

                        <div className="row align-items-end g-3">

                            <div className="col-md-3">
                                <label className="form-label">
                                    From Date
                                </label>

                                <input
                                    type="date"
                                    className="form-control"
                                    value={fromDate}
                                    onChange={(e) => setFromDate(e.target.value)}
                                />
                            </div>

                            <div className="col-md-3">
                                <label className="form-label">
                                    To Date
                                </label>

                                <input
                                    type="date"
                                    className="form-control"
                                    value={toDate}
                                    onChange={(e) => setToDate(e.target.value)}
                                />
                            </div>

                            <div className="col-md-3">
                                <button
                                    className="btn btn-success"
                                    onClick={handleGenerateReport}
                                    disabled={loading}
                                >
                                    {loading ? "Loading..." : "Generate Report"}
                                </button>
                            </div>

                        </div>
                    </div>
                </div> */}

                {/* Error Message */}
                {error && (
                    <div className="alert alert-danger d-flex justify-content-between align-items-center">
                        <span>{error}</span>

                        <button
                            type="button"
                            className="btn-close"
                            onClick={() => setError("")}
                        ></button>
                    </div>
                )}

                {/* Loading State */}
                {loading ? (
                    <div className="text-center py-5">
                        <div
                            className="spinner-border text-success"
                            role="status"
                        >
                            <span className="visually-hidden">
                                Loading...
                            </span>
                        </div>

                        <p className="mt-2 text-muted">
                            Loading dashboard data...
                        </p>
                    </div>
                ) : (
                    <>

                        {/* Summary Cards */}
                        <div className="row g-3 mb-4">

                            <div className="col-md-6">
                                <SummaryCard
                                    title="Today's Sales"
                                    amount={dashboardData.summary.todaySales}
                                    icon="bi-calendar-check"
                                />
                            </div>

                            <div className="col-md-6">
                                <SummaryCard
                                    title="Monthly Sales"
                                    amount={dashboardData.summary.monthlySales}
                                    icon="bi-graph-up-arrow"
                                />
                            </div>

                        </div>


                        {/* Sales Overview Chart */}
                        <SalesOverviewChart
                            salesData={dashboardData.salesOverview}
                        />

                        {/* Recent Sales */}
                        <RecentSales
                            salesData={dashboardData.recentSales}
                        />

                        {/* Top Selling Products */}
                        <TopSellingProducts
                            products={dashboardData.topSellingProducts}
                        />
                    </>
                )}

            </div>
            <Footer />
        </div>
    );
};

export default Dashboard;
