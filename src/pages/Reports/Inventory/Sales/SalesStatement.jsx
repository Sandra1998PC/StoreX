import React, { useEffect, useState } from 'react'
import Navbar from '../../../../components/Navbar'
import Footer from '../../../../components/Footer'
import './SalesStatement.css'
import { getDistinctInvoiceNumbersAPI, getSalesStatementAPI, getDistinctCustomerNamesAPI } from "../../../../services/allAPIs";
import { toast } from "react-toastify";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import Select from "react-select";
import * as XLSX from "xlsx";

function SalesStatement() {
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [inventoryNo, setInventoryNo] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [salesData, setSalesData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [recordsPerPage, setRecordsPerPage] = useState(10);
  const [invoiceNumbers, setInvoiceNumbers] = useState([]);
  const [reportSearch, setReportSearch] = useState("");
  const [customerNames, setCustomerNames] = useState([]);

  const getCustomerNames = async () => {
    try {
      const result = await getDistinctCustomerNamesAPI();

      if (result?.status === 200) {
        setCustomerNames(result.data.data);
        console.log(result.data.data);
      }
    } catch (error) {
      console.error("Error fetching customer names:", error);
    }
  };

  useEffect(() => {
    getCustomerNames();
  }, []);

  const customerOptions = customerNames.map((customer) => ({
    value: customer,
    label: customer
  }));

  const getInvoiceNumbers = async () => {
    try {
      const result = await getDistinctInvoiceNumbersAPI();
      if (result?.status === 200) {
        setInvoiceNumbers(result.data.data);
      }
    } catch (error) {
      console.error("Error fetching invoice numbers:", error);
    }
  };

  useEffect(() => {
    getInvoiceNumbers();
  }, []);

  const handleGenerateReport = async (e) => {
    e.preventDefault();

    if (!fromDate || !toDate) {
      toast.error("Please select From Date and To Date");
      return;
    }

    if (fromDate > toDate) {
      toast.error("From Date cannot be greater than To Date");
      return;
    }

    try {
      setLoading(true);

      const reqBody = {
        fromDate,
        toDate,
        inventoryNo: inventoryNo.trim(),
        customerName: customerName.trim()
      };

      console.log("Sales Statement Request:", reqBody);

      const response = await getSalesStatementAPI(reqBody);

      console.log("Sales Statement Response:", response.data);

      if (response.status === 200 && response.data.success) {
        setSalesData(response.data.data);

        if (response.data.data.length > 0) {
          toast.success("Report generated successfully");
        } else {
          toast.info("No sales records found");
        }
      }

    } catch (error) {
      console.error("Sales Statement Error:", error);
      console.log("Backend Error Response:", error.response?.data);

      toast.error(
        error.response?.data?.message ||
        "Failed to generate Sales Statement"
      );

    } finally {
      setLoading(false);
    }
    setCurrentPage(1)
  };

  const handleReset = () => {
    setFromDate("");
    setToDate("");
    setInventoryNo("");
    setCustomerName("");
    setSalesData([]);
    setCurrentPage(1)
  };

  const invoiceOptions = invoiceNumbers.map((invoice) => ({
    value: invoice,
    label: invoice
  }));

  // Search functionality
  const filteredSalesData = salesData.filter((item) => {
    const searchValue = reportSearch.toLowerCase().trim();

    return (
      item.InvoiceNumber?.toLowerCase().includes(searchValue) ||
      item.CustomerName?.toLowerCase().includes(searchValue) ||
      "general customer".includes(searchValue) &&
      !item.CustomerName
    );
  });

  // Pagination
  const totalPages = Math.ceil(filteredSalesData.length / recordsPerPage);

  const indexOfLastRecord = currentPage * recordsPerPage;
  const indexOfFirstRecord = indexOfLastRecord - recordsPerPage;

  const currentRecords = filteredSalesData.slice(
    indexOfFirstRecord,
    indexOfLastRecord
  );

  // Filtered total amount
  const totalAmount = filteredSalesData.reduce(
    (total, item) => total + Number(item.NetAmount || 0),
    0
  );


  const handleExportExcel = () => {
    try {
      if (filteredSalesData.length === 0) {
        toast.warning("No sales records available to export");
        return;
      }

      // Format dates
      const formatDate = (date) => {
        if (!date) return "";

        const d = new Date(date + "T00:00:00");

        return d.toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric"
        }).replace(/ /g, "-");
      };

      const formattedFromDate = formatDate(fromDate);
      const formattedToDate = formatDate(toDate);

      // Report heading
      const reportTitle = `Sales Statement From ${formattedFromDate} To ${formattedToDate}`;

      // Prepare Excel data
      const excelData = filteredSalesData.map((item) => ({
        "Inv.No": item.InvoiceNumber,
        "Inv.Date": new Date(item.InvoiceDate)
          .toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric"
          })
          .replace(/ /g, "/"),
        "Part Name": item.CustomerName || "General Customer",
        "Net Amount": Number(item.NetAmount || 0)
      }));

      // Create worksheet with heading
      const worksheet = XLSX.utils.aoa_to_sheet([
        [reportTitle],
        [],
        ["Inv.No", "Inv.Date", "Part Name", "Net Amount"]
      ]);

      // Add report records
      XLSX.utils.sheet_add_json(
        worksheet,
        excelData,
        {
          origin: "A4",
          skipHeader: true
        }
      );

      // Add Grand Total
      const totalRow = excelData.length + 4;

      XLSX.utils.sheet_add_aoa(
        worksheet,
        [
          ["", "", "Grand Total", Number(totalAmount || 0).toFixed(2)]
        ],
        { origin: `A${totalRow}` }
      );

      // Merge heading cells
      worksheet["!merges"] = [
        {
          s: { r: 0, c: 0 },
          e: { r: 0, c: 3 }
        }
      ];

      // Set column widths
      worksheet["!cols"] = [
        { wch: 18 },
        { wch: 18 },
        { wch: 30 },
        { wch: 18 }
      ];

      // Create workbook
      const workbook = XLSX.utils.book_new();

      XLSX.utils.book_append_sheet(
        workbook,
        worksheet,
        "Sales Statement"
      );

      // Export Excel
      XLSX.writeFile(
        workbook,
        "StoreX_Sales_Statement.xlsx"
      );

      toast.success("Excel exported successfully!");

    } catch (error) {
      console.error("Excel Export Error:", error);
      toast.error("Failed to export Excel");
    }
  };


  return (
    <>
      <Navbar />
      <div>
        <div className="sales-statement-container">

          <div className="sales-statement-header">
            <div>
              <h4>Sales Statement</h4>
              <p>View and analyze your sales transactions</p>
            </div>
          </div>

          {/* Filters */}
          <div className="sales-statement-card">

            <div className="sales-statement-card-heading">
              <h5>
                <i className="bi bi-funnel me-2"></i>
                Report Filters
              </h5>
              <p>Choose the criteria to generate your report</p>
            </div>

            <form onSubmit={handleGenerateReport}>
              <div className="row g-3">

                <div className="col-md-2">
                  <label>From Date <span>*</span></label>
                  <DatePicker
                    selected={fromDate ? new Date(fromDate + "T00:00:00") : null}
                    onChange={(date) =>
                      setFromDate(date ? date.toLocaleDateString("en-CA") : "")
                    }
                    dateFormat="dd/MMM/yyyy"
                    maxDate={
                      toDate
                        ? new Date(Math.min(new Date(toDate + "T00:00:00"), new Date()))
                        : new Date()
                    }
                    placeholderText="DD/MMM/YYYY"
                    className="form-control"
                    required
                  />
                </div>

                <div className="col-md-2">
                  <label>To Date <span>*</span></label>
                  <DatePicker
                    selected={toDate ? new Date(toDate + "T00:00:00") : null}
                    onChange={(date) =>
                      setToDate(date ? date.toLocaleDateString("en-CA") : "")
                    }
                    dateFormat="dd/MMM/yyyy"
                    minDate={fromDate ? new Date(fromDate + "T00:00:00") : null}
                    maxDate={new Date()}
                    placeholderText="DD/MMM/YYYY"
                    className="form-control"
                    required
                  />
                </div>

                <div className="col-md-3">
                  <label>Inventory No.</label>

                  <Select
                    options={invoiceOptions}
                    value={
                      inventoryNo
                        ? { value: inventoryNo, label: inventoryNo }
                        : null
                    }
                    onChange={(selectedOption) =>
                      setInventoryNo(selectedOption ? selectedOption.value : "")
                    }
                    placeholder="Search invoice number..."
                    isClearable
                    isSearchable
                    classNamePrefix="invoice-select"
                    noOptionsMessage={() => "No invoice number found"}
                  />
                </div>

                <div className="col-md-3">
                  <label>Customer Name</label>

                  <Select
                    options={customerNames.map((customer) => ({
                      value: customer,
                      label: customer
                    }))}
                    value={
                      customerName
                        ? { value: customerName, label: customerName }
                        : null
                    }
                    onChange={(selectedOption) =>
                      setCustomerName(selectedOption ? selectedOption.value : "")
                    }
                    placeholder="Search customer name..."
                    isClearable
                    isSearchable
                    classNamePrefix="customer-select"
                    noOptionsMessage={() => "No customer found"}
                  />
                </div>

              </div>

              <div className="sales-statement-actions">
                <button
                  type="button"
                  className="btn-reset"
                  onClick={handleReset}
                >
                  <i className="bi bi-arrow-counterclockwise me-1"></i>
                  Reset
                </button>

                <button
                  type="submit"
                  className="btn-generate"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2"></span>
                      Generating...
                    </>
                  ) : (
                    <>
                      <i className="bi bi-file-earmark-bar-graph me-2"></i>
                      Generate Report
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* Report */}
          <div className="sales-statement-card mt-4">

            <div className="sales-statement-report-heading">
              <div>
                <h5>Sales Statement</h5>
                <p>Invoice-wise sales details</p>
              </div>

              <div className="report-buttons">
                <button className="btn-export" onClick={handleExportExcel}>
                  <i className="bi bi-file-earmark-excel me-1"></i>
                  Excel
                </button>
                {/* <button className="btn-print">
                  <i className="bi bi-printer me-1"></i>
                  Print
                </button> */}
              </div>
            </div>

            <div className="search-div">

              {/* Search */}
              <div className="sales-report-search">
                <div className="search-input-wrapper">
                  <i className="bi bi-search"></i>

                  <input
                    type="text"
                    className="form-control"
                    placeholder="Search invoice number or customer name..."
                    value={reportSearch}
                    onChange={(e) => {
                      setReportSearch(e.target.value);
                      setCurrentPage(1);
                    }}
                  />

                  {reportSearch && (
                    <button
                      type="button"
                      className="clear-search"
                      onClick={() => setReportSearch("")}
                    >
                      <i className="bi bi-x-circle"></i>
                    </button>
                  )}
                </div>
              </div>

              {/* Summary */}
              <div className="sales-summary">

                <div className="summary-box">
                  <span>Total Invoices</span>
                  <h4>{filteredSalesData.length}</h4>
                </div>

                <div className="summary-box">
                  <span>Total Net Amount</span>
                  <h4>
                    ₹ {totalAmount.toLocaleString("en-IN", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2
                    })}
                  </h4>
                </div>

              </div>
            </div>


            <div className="table-responsive">
              <table className="table sales-statement-table">
                <thead>
                  <tr>
                    <th>Inv.No</th>
                    <th>Inv.Date</th>
                    <th>Part Name</th>
                    <th className="text-end">Net Amount</th>
                  </tr>
                </thead>

                <tbody>
                  {currentRecords.length > 0 ? (
                    currentRecords.map((item, index) => (
                      <tr key={item._id || index}>
                        <td>{item.InvoiceNumber}</td>

                        <td>
                          {new Date(item.InvoiceDate)
                            .toLocaleDateString("en-GB", {
                              day: "2-digit",
                              month: "short",
                              year: "numeric"
                            })
                            .replace(/ /g, "/")}
                        </td>

                        <td>
                          {item.CustomerName || "General Customer"}
                        </td>

                        <td className="text-end">
                          {Number(item.NetAmount).toLocaleString("en-IN", {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2
                          })}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="4" className="text-center py-5">
                        <i className="bi bi-receipt empty-icon"></i>

                        <p className="mt-2 mb-0">
                          {reportSearch
                            ? "No matching sales records found"
                            : "No sales records found"}
                        </p>

                        <small>
                          {reportSearch
                            ? "Try searching with another invoice number or customer name"
                            : "Select the date range and generate a report"}
                        </small>
                      </td>
                    </tr>
                  )}
                </tbody>

                {filteredSalesData.length > 0 && (
                  <tfoot>
                    <tr>
                      <th colSpan="3" className="text-end">
                        Grand Total
                      </th>
                      <th className="text-end">
                        ₹ {totalAmount.toLocaleString("en-IN", {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2
                        })}
                      </th>
                    </tr>
                  </tfoot>
                )}
              </table>

              {/* Pagination */}
              {filteredSalesData.length > 0 && (
                <div className="sales-pagination">

                  <div className="pagination-info">
                    Showing{" "}
                    <strong>{indexOfFirstRecord + 1}</strong>
                    {" "}to{" "}
                    <strong>
                      {Math.min(indexOfLastRecord, filteredSalesData.length)}
                    </strong>
                    {" "}of{" "}
                    <strong>{filteredSalesData.length}</strong> records
                  </div>

                  <div className="pagination-controls">

                    <select
                      className="form-select page-size-select"
                      value={recordsPerPage}
                      onChange={(e) => {
                        setRecordsPerPage(Number(e.target.value));
                        setCurrentPage(1);
                      }}
                    >
                      <option value={5}>5</option>
                      <option value={10}>10</option>
                      <option value={20}>20</option>
                      <option value={50}>50</option>
                    </select>

                    <button
                      className="pagination-btn"
                      disabled={currentPage === 1}
                      onClick={() => setCurrentPage(prev => prev - 1)}
                    >
                      <i className="bi bi-chevron-left"></i>
                    </button>

                    {Array.from(
                      { length: totalPages },
                      (_, index) => index + 1
                    ).map((page) => (
                      <button
                        key={page}
                        className={`pagination-btn ${currentPage === page ? "active" : ""
                          }`}
                        onClick={() => setCurrentPage(page)}
                      >
                        {page}
                      </button>
                    ))}

                    <button
                      className="pagination-btn"
                      disabled={currentPage === totalPages}
                      onClick={() => setCurrentPage(prev => prev + 1)}
                    >
                      <i className="bi bi-chevron-right"></i>
                    </button>

                  </div>
                </div>
              )}
            </div>

          </div>

        </div>
      </div>
      <Footer />
    </>
  )
}

export default SalesStatement
