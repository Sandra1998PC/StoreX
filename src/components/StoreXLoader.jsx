
import React from "react";
import "./StoreXLoader.css";

const StoreXLoader = () => {
    return (
    <div className="storex-loader">
      <div className="loader-spinner"></div>

      <h2>StoreX</h2>

      <p>Loading your workspace...</p>

      <div className="loader-dots">
        <span></span>
        <span></span>
        <span></span>
      </div>
    </div>
  );
};

export default StoreXLoader;
