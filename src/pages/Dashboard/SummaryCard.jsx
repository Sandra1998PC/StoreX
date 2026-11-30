
import React from "react";

const SummaryCard = ({ title, amount, icon }) => {

    const formatCurrency = (value) => {
        return new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }).format(value || 0);
    };

    return (
        <div className="card dashboard-summary-card">
            <div className="card-body">

                <div className="d-flex justify-content-between align-items-center">

                    <div>
                        <h6>{title}</h6>
                        <h3>{formatCurrency(amount)}</h3>
                    </div>

                    <div className="dashboard-summary-icon">
                        <i className={`bi ${icon}`}></i>
                    </div>

                </div>

            </div>
        </div>
    );
};

export default SummaryCard;
