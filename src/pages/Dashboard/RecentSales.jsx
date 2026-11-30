
import React from "react";

const RecentSales = ({ salesData = [] }) => {

    // Format Date
    const formatDate = (date) => {
        if (!date) return "-";

        return new Date(date).toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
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

    return (
        <div className="card dashboard-content-card mb-4">

            <div className="card-body">

                <div className="dashboard-section-heading mb-3">
                    <div>
                        <h5>Recent Sales</h5>
                        <p>Latest 10 sales invoices</p>
                    </div>
                </div>

                <div className="table-responsive">

                    <table className="table table-hover dashboard-table">

                        <thead>
                            <tr>
                                <th>Inv. No.</th>
                                <th>Inv. Date</th>
                                <th>Customer Name</th>
                                <th className="text-end">
                                    Net Amount
                                </th>
                            </tr>
                        </thead>

                        <tbody>

                            {salesData.length > 0 ? (

                                salesData.map((item, index) => (

                                    <tr key={item.invoiceNumber || index}>

                                        <td className="fw-semibold">
                                            {item.invoiceNumber}
                                        </td>

                                        <td>
                                            {formatDate(item.date)}
                                        </td>

                                        <td>
                                            {item.customerName || "General Customer"}
                                        </td>

                                        <td className="text-end fw-semibold">
                                            {formatCurrency(item.netAmount)}
                                        </td>

                                    </tr>

                                ))

                            ) : (

                                <tr>
                                    <td
                                        colSpan="4"
                                        className="text-center text-muted py-4"
                                    >
                                        No recent sales available.
                                    </td>
                                </tr>

                            )}

                        </tbody>

                    </table>

                </div>

            </div>

        </div>
    );
};

export default RecentSales;
