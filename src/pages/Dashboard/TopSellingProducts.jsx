
import React from "react";

const TopSellingProducts = ({ products = [] }) => {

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
                        <h5>Top Selling Products</h5>
                        <p>Top 5 products based on quantity sold</p>
                    </div>
                </div>

                <div className="table-responsive">

                    <table className="table table-hover dashboard-table">

                        <thead>
                            <tr>
                                <th>Product Code</th>
                                <th>Product Name</th>
                                <th className="text-end">Qty Sold</th>
                                <th className="text-end">Total Amount</th>
                            </tr>
                        </thead>

                        <tbody>

                            {products.length > 0 ? (

                                products.map((item, index) => (

                                    <tr key={item.productId || index}>

                                        <td className="fw-semibold">
                                            {item.productCode}
                                        </td>

                                        <td>
                                            {item.productName}
                                        </td>

                                        <td className="text-end">
                                            {Number(item.totalQty || 0).toLocaleString("en-IN")}
                                        </td>

                                        <td className="text-end fw-semibold">
                                            {formatCurrency(item.totalAmount)}
                                        </td>

                                    </tr>

                                ))

                            ) : (

                                <tr>
                                    <td
                                        colSpan="4"
                                        className="text-center text-muted py-4"
                                    >
                                        No product sales available.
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

export default TopSellingProducts;
