
import React, { useState } from "react";
import { toast } from "react-toastify";
import * as XLSX from "xlsx-js-style";
import "./SalesDayBook.css";
import { getSalesDayBookAPI } from "../../../../services/allAPIs";
import Navbar from "../../../../components/Navbar";
import Footer from "../../../../components/Footer";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import StoreXLoader from "../../../../components/StoreXLoader";

const SalesDayBook = () => {

  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const [salesData, setSalesData] = useState([]);
  const [taxSummary, setTaxSummary] = useState([]);

  const [summary, setSummary] = useState({
    totalQty: 0,
    totalAmount: 0,
    totalTaxAmount: 0
  });

  const [loading, setLoading] = useState(false);
  const [generated, setGenerated] = useState(false);

  // Format amount to minimum 2 decimal places
  const formatAmount = (amount) => {
    return Number(amount || 0).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  };

  // Format date
  const formatDate = (date) => {
    if (!date) return "";

    return new Date(date + "T00:00:00").toLocaleDateString(
      "en-GB",
      {
        day: "2-digit",
        month: "short",
        year: "numeric"
      }
    );
  };

  // Generate Sales DayBook
  const handleGenerateReport = async (e) => {
    e.preventDefault();

    if (!fromDate || !toDate) {
      toast.warning("Please select both From Date and To Date");
      return;
    }

    if (fromDate > toDate) {
      toast.warning("From Date cannot be later than To Date");
      return;
    }

    try {
      setLoading(true);
      setGenerated(false);

      const reqBody = {
        fromDate,
        toDate
      };

      const result = await getSalesDayBookAPI(reqBody);

      console.log("Sales DayBook Response:", result);

      if (result.status === 200 && result.data?.success) {
        const reportData = result.data.report || [];
        const gstData = result.data.taxSummary || [];

        setSalesData(reportData);
        setTaxSummary(gstData);

        setSummary({
          totalQty: Number(result.data.summary?.totalQty || 0),
          totalAmount: Number(result.data.summary?.totalAmount || 0),
          totalTaxAmount: Number(result.data.summary?.totalTaxAmount || 0)
        });

        setGenerated(true);

        toast.success("Sales DayBook report generated successfully");
      } else {
        setSalesData([]);
        setTaxSummary([]);

        setSummary({
          totalQty: 0,
          totalAmount: 0,
          totalTaxAmount: 0
        });

        setGenerated(false);

        toast.error(
          result.data?.message || "Failed to generate Sales DayBook report"
        );
      }

    } catch (error) {
      console.error("Error generating Sales DayBook report:", error);

      setSalesData([]);
      setTaxSummary([]);

      setSummary({
        totalQty: 0,
        totalAmount: 0,
        totalTaxAmount: 0
      });

      setGenerated(false);

      toast.error(
        error.response?.data?.message || "Something went wrong while generating the report"
      );

    } finally {
      setLoading(false);
    }
  };

  // Reset
  const handleReset = () => {
    setFromDate("");
    setToDate("");
    setSalesData([]);
    setTaxSummary([]);

    setSummary({
      totalQty: 0,
      totalAmount: 0,
      totalTaxAmount: 0
    });

    setGenerated(false);
  };

  // Export Excel
  const handleExportExcel = () => {
    try {
      if (salesData.length === 0) {
        toast.warning("No sales records available to export");
        return;
      }

      const workbook = XLSX.utils.book_new();

      const formatReportDate = (date) => {
        if (!date) return "";

        return new Date(`${date}T00:00:00`).toLocaleDateString(
          "en-GB",
          {
            day: "2-digit",
            month: "short",
            year: "numeric"
          }
        ).replace(/ /g, "-");
      };

      const from = formatReportDate(fromDate);
      const to = formatReportDate(toDate);

      // Report heading
      const heading = [
        `Sales DayBook Summary From ${from} To ${to}`
      ];

      // Product headers
      const productHeaders = [
        "Product Code",
        "Product Name",
        "Qty",
        "Total Amt",
        "Tax Amt."
      ];

      // Product data
      const productRows = salesData.map((item) => [
        item.ProductCode || "",
        item.ProductName || "",
        Number(item.totalQty ?? item.Qty ?? 0),
        Number(item.totalAmount ?? item.TotalAmt ?? 0),
        Number(item.totalTaxAmount ?? item.TaxAmt ?? 0)
      ]);

      // Grand total
      const totalRow = [
        "",
        "Total --->",
        Number(summary.totalQty || 0),
        Number(summary.totalAmount || 0),
        Number(summary.totalTaxAmount || 0)
      ];

      // GST headers
      const gstHeading = [
        "",
        "Tax Description",
        "",
        "Taxable Amount",
        "Tax"
      ];

      // GST data
      const gstRows = taxSummary.map((item) => [
        "",
        item.taxName || "GST 0%",
        "",
        Number(item.taxableAmount ?? item.TaxableAmount ?? 0),
        Number(item.taxAmount ?? item.Tax ?? 0)
      ]);

      // Worksheet data
      const worksheetData = [
        heading,
        [],
        productHeaders,
        ...productRows,
        [],
        totalRow,
        [],
        gstHeading,
        [],
        ...gstRows
      ];

      const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);

      // --------------------------------
      // EXCEL STYLES
      // --------------------------------

      const headingStyle = {
        fill: {
          patternType: "solid",
          fgColor: { rgb: "205C37" }
        },
        font: {
          bold: true,
          color: { rgb: "FFFFFF" },
          sz: 14
        },
        alignment: {
          horizontal: "center",
          vertical: "center"
        }
      };

      const headerStyle = {
        fill: {
          patternType: "solid",
          fgColor: { rgb: "367C50" }
        },
        font: {
          bold: true,
          color: { rgb: "FFFFFF" },
          sz: 11
        },
        alignment: {
          horizontal: "center",
          vertical: "center"
        },
        border: {
          top: {
            style: "thin",
            color: { rgb: "205C37" }
          },
          bottom: {
            style: "thin",
            color: { rgb: "205C37" }
          }
        }
      };

      const totalStyle = {
        fill: {
          patternType: "solid",
          fgColor: { rgb: "E2F0E6" }
        },
        font: {
          bold: true,
          color: { rgb: "205C37" }
        },
        border: {
          top: {
            style: "thin",
            color: { rgb: "205C37" }
          }
        }
      };

      const normalStyle = {
        font: {
          color: { rgb: "333333" }
        },
        alignment: {
          vertical: "center"
        }
      };

      // Helper to create cells and apply styles,
      // including cells that are otherwise empty.
      const applyRowStyle = (rowIndex, style) => {
        for (let col = 0; col < 5; col++) {
          const address = XLSX.utils.encode_cell({
            r: rowIndex,
            c: col
          });

          if (!worksheet[address]) {
            worksheet[address] = {
              t: "s",
              v: ""
            };
          }

          worksheet[address].s = style;
        }
      };

      // --------------------------------
      // APPLY STYLES
      // --------------------------------

      // Report title - row 1
      applyRowStyle(0, headingStyle);

      // Merge title across A1:E1
      worksheet["!merges"] = [
        {
          s: { r: 0, c: 0 },
          e: { r: 0, c: 4 }
        }
      ];

      // Product headers - row 3
      applyRowStyle(2, headerStyle);

      // Grand total row
      const totalRowIndex = 4 + salesData.length;
      applyRowStyle(totalRowIndex, totalStyle);

      // GST headers
      const gstHeaderRowIndex = totalRowIndex + 2;
      applyRowStyle(gstHeaderRowIndex, headerStyle);

      // Apply normal styles to data rows
      for (let row = 3; row < 3 + salesData.length; row++) {
        for (let col = 0; col < 5; col++) {
          const address = XLSX.utils.encode_cell({
            r: row,
            c: col
          });

          if (worksheet[address]) {
            worksheet[address].s = normalStyle;
          }
        }
      }

      // --------------------------------
      // NUMBER FORMATTING
      // --------------------------------

      const range = XLSX.utils.decode_range(worksheet["!ref"]);

      for (let row = 0; row <= range.e.r; row++) {
        for (let col = 2; col <= 4; col++) {
          const address = XLSX.utils.encode_cell({
            r: row,
            c: col
          });

          if (
            worksheet[address] &&
            typeof worksheet[address].v === "number"
          ) {
            worksheet[address].z = "0.00";

            worksheet[address].s = {
              ...(worksheet[address].s || {}),
              alignment: {
                horizontal: "right",
                vertical: "center"
              }
            };
          }
        }
      }

      // --------------------------------
      // COLUMN WIDTHS AND ROW HEIGHTS
      // --------------------------------

      worksheet["!cols"] = [
        { wch: 18 },
        { wch: 38 },
        { wch: 12 },
        { wch: 18 },
        { wch: 15 }
      ];

      worksheet["!rows"] = [
        { hpt: 30 },
        { hpt: 8 },
        { hpt: 25 }
      ];

      // Append worksheet
      XLSX.utils.book_append_sheet(
        workbook,
        worksheet,
        "Sales DayBook Summary"
      );

      // Download
      XLSX.writeFile(
        workbook,
        `Sales_DayBook_${from}_${to}.xlsx`
      );

      toast.success("Sales DayBook exported successfully");

    } catch (error) {
      console.error("Excel export error:", error);
      toast.error("Failed to export Sales DayBook");
    }
  };

  const today = new Date().toLocaleDateString("en-CA");

  return (
    <div>
      {loading && (<StoreXLoader/>)}
      <Navbar />
      <div className="sales-daybook-page">

        {/* Page Header */}
        <div className="sales-daybook-heading">
          <div className="sales-daybook-heading-icon">
            <i className="bi bi-journal-text"></i>
          </div>

          <div>
            <h4>Sales DayBook Summary</h4>
            <p>View product-wise sales and GST summary</p>
          </div>
        </div>

        {/* Filter Section */}
        <div className="sales-daybook-filter-card">

          <div className="sales-daybook-card-heading">
            <h5>
              <i className="bi bi-funnel me-2"></i>
              Report Filters
            </h5>
            <p>Select the date range to generate the report</p>
          </div>

          <form onSubmit={handleGenerateReport}>
            <div className="sales-daybook-filter-card">

              <div className="sales-daybook-filter-heading">
                <div>
                  <h5>Sales DayBook</h5>
                  <p>Generate product-wise sales and GST summary for the selected period</p>
                </div>
              </div>

              <div className="row align-items-end">


                <div className="col-md-3 mb-3">
                  <label>From Date <span>*</span></label>
                  <DatePicker
                    selected={fromDate ? new Date(`${fromDate}T00:00:00`) : null}
                    onChange={(date) =>
                      setFromDate(date ? date.toLocaleDateString("en-CA") : "")
                    }
                    dateFormat="dd/MMM/yyyy"
                    showMonthDropdown
                    showYearDropdown
                    dropdownMode="select"
                    yearDropdownItemNumber={15}
                    scrollableYearDropdown
                    maxDate={toDate ? new Date(`${toDate}T00:00:00`) : new Date()}
                    placeholderText="DD/MMM/YYYY"
                    className="form-control"
                    required
                  />
                </div>

                <div className="col-md-3 mb-3">
                  <label>To Date <span>*</span></label>
                  <DatePicker
                    selected={toDate ? new Date(`${toDate}T00:00:00`) : null}
                    onChange={(date) =>
                      setToDate(date ? date.toLocaleDateString("en-CA") : "")
                    }
                    dateFormat="dd/MMM/yyyy"
                    showMonthDropdown
                    showYearDropdown
                    dropdownMode="select"
                    yearDropdownItemNumber={15}
                    scrollableYearDropdown
                    minDate={fromDate ? new Date(`${fromDate}T00:00:00`) : undefined}
                    maxDate={new Date()}
                    placeholderText="DD/MMM/YYYY"
                    className="form-control"
                    required
                  />
                </div>


                <div className="col-md-6 mb-3 d-flex align-items-center justify-content-center">
                  <div className="sales-daybook-filter-actions">

                    <button
                      type="submit"
                      className="sales-daybook-generate-btn"
                      disabled={loading}
                    >
                      {loading ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2"></span>
                          Generating...
                        </>
                      ) : (
                        <>
                          <i className="bi bi-search me-2"></i>
                          Generate Report
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      className="sales-daybook-reset-btn"
                      onClick={handleReset}
                      disabled={loading}
                    >
                      <i className="bi bi-arrow-counterclockwise me-1"></i>
                      Reset
                    </button>

                  </div>
                </div>

              </div>
            </div>
          </form>
        </div>

        {/* Generated Report */}
        {generated && (
          <>
            {/* Report Period and Export */}
            <div className="sales-daybook-report-info">
              <div>
                <i className="bi bi-calendar3 me-2"></i>
                <strong>Report Period:</strong>{" "}
                {formatDate(fromDate)} - {formatDate(toDate)}
              </div>

              <button
                className="sales-daybook-export-btn"
                onClick={handleExportExcel}
                disabled={!salesData.length}
              >
                <i className="bi bi-file-earmark-excel me-2"></i>
                Export Excel
              </button>
            </div>

            {/* Summary Cards */}
            <div className="row g-3 sales-daybook-summary-cards">

              <div className="col-md-4">
                <div className="sales-daybook-summary-card">
                  <div className="summary-card-icon quantity-icon">
                    <i className="bi bi-box-seam"></i>
                  </div>
                  <div>
                    <p>Total Quantity</p>
                    <h4>
                      {Number(summary.totalQty).toLocaleString("en-IN")}
                    </h4>
                  </div>
                </div>
              </div>

              <div className="col-md-4">
                <div className="sales-daybook-summary-card">
                  <div className="summary-card-icon amount-icon">
                    <i className="bi bi-currency-rupee"></i>
                  </div>
                  <div>
                    <p>Total Amount</p>
                    <h4>₹ {formatAmount(summary.totalAmount)}</h4>
                  </div>
                </div>
              </div>

              <div className="col-md-4">
                <div className="sales-daybook-summary-card">
                  <div className="summary-card-icon tax-icon">
                    <i className="bi bi-receipt"></i>
                  </div>
                  <div>
                    <p>Total Tax Amount</p>
                    <h4>₹ {formatAmount(summary.totalTaxAmount)}</h4>
                  </div>
                </div>
              </div>

            </div>

            {/* Product-wise Summary */}
            <div className="sales-daybook-table-card">

              <div className="sales-daybook-table-heading">
                <div>
                  <h5>Product-wise Sales Summary</h5>
                  <p>Consolidated sales details for each product</p>
                </div>

                <span className="sales-daybook-record-count">
                  {salesData.length} Products
                </span>
              </div>

              <div className="table-responsive">
                <table className="table sales-daybook-table">
                  <thead>
                    <tr>
                      <th>Sl. No.</th>
                      <th>Product Code</th>
                      <th>Product Name</th>
                      <th className="text-end">Qty</th>
                      <th className="text-end">Total Amt</th>
                      <th className="text-end">Tax Amt.</th>
                    </tr>
                  </thead>

                  <tbody>
                    {salesData.length > 0 ? (
                      salesData.map((item, index) => (
                        <tr key={`${item.ProductCode}-${index}`}>
                          <td>{index + 1}</td>
                          <td>{item.ProductCode}</td>
                          <td>{item.ProductName}</td>
                          <td className="text-end">{item.Qty}</td>
                          <td className="text-end">
                            {formatAmount(item.TotalAmt)}
                          </td>
                          <td className="text-end">
                            {formatAmount(item.TaxAmt)}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="6" className="text-center py-4">
                          <i className="bi bi-inbox sales-daybook-empty-icon"></i>
                          <p className="mb-0 mt-2">
                            No sales records found for the selected period.
                          </p>
                        </td>
                      </tr>
                    )}
                  </tbody>

                  {salesData.length > 0 && (
                    <tfoot>
                      <tr>
                        <th colSpan="3" className="text-end">
                          Total ---&gt;
                        </th>
                        <th className="text-end">
                          {summary.totalQty}
                        </th>
                        <th className="text-end">
                          {formatAmount(summary.totalAmount)}
                        </th>
                        <th className="text-end">
                          {formatAmount(summary.totalTaxAmount)}
                        </th>
                      </tr>
                    </tfoot>
                  )}
                </table>
              </div>
            </div>

            {/* GST Summary */}
            <div className="sales-daybook-table-card">

              <div className="sales-daybook-table-heading">
                <div>
                  <h5>
                    <i className="bi bi-percent me-2"></i>
                    GST Summary
                  </h5>
                  <p>Taxable amount and tax grouped by GST rate</p>
                </div>
              </div>

              <div className="table-responsive">
                <table className="table sales-daybook-table">
                  <thead>
                    <tr>
                      <th>Sl. No.</th>
                      <th>Tax Description</th>
                      <th className="text-end">Taxable Amount</th>
                      <th className="text-end">Tax</th>
                    </tr>
                  </thead>

                  <tbody>
                    {taxSummary.length > 0 ? (
                      taxSummary.map((item, index) => (
                        <tr key={`${item.taxName}-${index}`}>
                          <td>{index + 1}</td>
                          <td>
                            <span className="tax-name-badge">
                              {item.taxName}
                            </span>
                          </td>
                          <td className="text-end">
                            {formatAmount(item.TaxableAmount)}
                          </td>
                          <td className="text-end">
                            {formatAmount(item.Tax)}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="4" className="text-center py-4">
                          No tax records found.
                        </td>
                      </tr>
                    )}
                  </tbody>

                  {taxSummary.length > 0 && (
                    <tfoot>
                      <tr>
                        <th colSpan="2" className="text-end">
                          Total ---&gt;
                        </th>
                        <th className="text-end">
                          {formatAmount(summary.totalAmount)}
                        </th>
                        <th className="text-end">
                          {formatAmount(summary.totalTaxAmount)}
                        </th>
                      </tr>
                    </tfoot>
                  )}
                </table>
              </div>
            </div>
          </>
        )}

        {/* Initial State */}
        {!generated && !loading && (
          <div className="sales-daybook-initial-state">
            <div className="sales-daybook-initial-icon">
              <i className="bi bi-clipboard-data"></i>
            </div>

            <h5>Generate Your Sales DayBook Report</h5>
            <p>
              Select From Date and To Date, then click Generate
              Report to view product-wise sales and GST details.
            </p>
          </div>
        )}

      </div>
      <Footer />
    </div>
  );
};

export default SalesDayBook;
