import React, { useEffect, useState } from "react";
import {
  addProductAPI,
  getProductAPI,
  updateProductAPI,
  deleteProductAPI,
  getProductGroupAPI,
  getTaxAPI,
  getDistinctUnitsAPI,
} from "../../services/allAPIs";

import Swal from "sweetalert2";
import { toast } from "react-toastify";
import "./ProductMaster.css";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import axiosInstance from "../../services/axiosInstance";
import StoreXLoader from "../../components/StoreXLoader";

const ProductMaster = () => {
  const [products, setProducts] = useState([]);
  const [groups, setGroups] = useState([]);
  const [taxes, setTaxes] = useState([]);

  const [productName, setProductName] = useState("");
  const [productCode, setProductCode] = useState("");
  const [groupId, setGroupId] = useState("");
  const [taxId, setTaxId] = useState("");
  const [unitSearch, setUnitSearch] = useState("");
  const [unit, setUnit] = useState("");
  const [customUnit, setCustomUnit] = useState("");
  const [isCustomUnit, setIsCustomUnit] = useState(false);
  const [showUnitResults, setShowUnitResults] = useState(false);
  const [salesRate, setSalesRate] = useState("");
  const [purchaseRate, setPurchaseRate] = useState("");

  const [editId, setEditId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const recordsPerPage = 5;
  const [userData, setUserData] = useState(null);
  const [groupSearch, setGroupSearch] = useState("");
  const [showGroupResults, setShowGroupResults] = useState(false);
  const [taxSearch, setTaxSearch] = useState("");
  const [showTaxResults, setShowTaxResults] = useState(false);

  const [showModal, setShowModal] = useState(false);
  const [productImage, setProductImage] = useState(null);
  const [uploadedProductImage, setUploadedProductImage] = useState(null)
  const [imagePreview, setImagePreview] = useState("");

  const [units, setUnits] = useState([]);
  const [loader,setLoader] = useState(false)

  const getDistinctUnits = async () => {
    try {
      const response = await getDistinctUnitsAPI();
      console.log("unit response", response);
      if (response.status === 200) {
        setUnits(response.data.data);
      }

    } catch (error) {
      console.error("Error fetching units:", error);
    }
    console.log("Units : ", units)
  };

  const filteredUnits = units.filter((u) =>
    u.toLowerCase().includes(unitSearch.toLowerCase())
  );

  const getAllProducts = async () => {
    try {
      const response = await getProductAPI();
      console.log("getAllProducts response:", response);
      setProducts(response.data.data || []);
    } catch (error) {
      console.error("Error fetching products:", error);
    }
  };

  // -----------------------------
  // Generate Product Code
  // -----------------------------
  const generateProductCode = () => {
    const highestCode = products.reduce((max, product) => {
      const number = parseInt(
        product.productCode?.replace("PRD", ""),
        10
      );

      return Math.max(max, isNaN(number) ? 0 : number);
    }, 0);

    return "PRD" + String(highestCode + 1).padStart(3, "0");
  };

  const nextProductCode = generateProductCode();

  // -----------------------------
  // Fetch Groups
  // -----------------------------
  const getAllGroups = async () => {
    try {
      const response = await getProductGroupAPI();

      if (response.status === 200) {
        setGroups(response.data.data || []);
      }
    } catch (error) {
      console.error("Error fetching groups:", error);
      toast.error("Unable to load product groups");
    }
  };

  // -----------------------------
  // Fetch Taxes
  // -----------------------------
  const getAllTaxes = async () => {
    try {
      const response = await getTaxAPI();

      if (response.status === 200) {
        setTaxes(response.data.data || []);
      }
    } catch (error) {
      console.error("Error fetching taxes:", error);
      toast.error("Unable to load tax records");
    }
  };

  // -----------------------------
  // Load data on component mount
  // -----------------------------
  useEffect(() => {
    setLoader(true)
    const data = JSON.parse(sessionStorage.getItem("data"));
    setUserData(data);
    getAllProducts();
    getDistinctUnits();
    getAllGroups();
    getAllTaxes();
    setLoader(false)
  }, []);

  // -----------------------------
  // Clear / Reset Form
  // -----------------------------
  const handleCancel = () => {
    // Product details
    setProductName("");
    setProductCode("");
    setGroupId("");
    setTaxId("");
    setUnit("");
    setSalesRate("");
    setPurchaseRate("");

    // Product group search
    setGroupSearch("");
    setShowGroupResults(false);

    // Tax search
    setTaxSearch("");
    setShowTaxResults(false);

    // Unit search and custom unit
    setUnitSearch("");
    setCustomUnit("");
    setIsCustomUnit(false);
    setShowUnitResults(false);

    // Image
    setProductImage(null);
    setUploadedProductImage(null);
    setImagePreview("");

    // Edit state
    setEditId(null);

    // Clear file input
    const imageInput = document.getElementById("productImage");
    if (imageInput) {
      imageInput.value = "";
    }
  };

  // -----------------------------
  // Save / Update Product
  // -----------------------------
  const handleSubmit = async (e) => {

    e.preventDefault();

    const trimmedName = productName.trim();

    if (!trimmedName) {
      toast.error("Please enter product name");
      return;
    }

    if (!groupId) {
      toast.error("Please select product group");
      return;
    }

    if (!taxId) {
      toast.error("Please select GST / Tax");
      return;
    }

    // if (!unit) {
    //   toast.error("Please select unit");
    //   return;
    // }

    if (salesRate === "" || Number(salesRate) < 0) {
      toast.error("Please enter a valid sales rate");
      return;
    }

    if (purchaseRate === "" || Number(purchaseRate) < 0) {
      toast.error("Please enter a valid purchase rate");
      return;
    }

    // Duplicate product name validation
    const duplicateName = products.some(
      (product) =>
        product.productName?.toLowerCase() ===
        trimmedName.toLowerCase() &&
        product._id !== editId
    );

    if (duplicateName) {
      toast.error("Product name already exists");
      return;
    }

    const selectedUnit = isCustomUnit
      ? customUnit.trim().toUpperCase()
      : unit;

    if (!selectedUnit) {
      toast.error("Please select or enter a unit");
      return;
    }

    if (selectedUnit.length > 3) {
      toast.error("Unit should not exceed 3 characters");
      return;
    }

    const selectedGroup = groups.find(
      (group) => group._id === groupId
    );

    const selectedTax = taxes.find(
      (tax) => tax._id === taxId
    );

    // Create FormData
    const formData = new FormData();

    formData.append("productName", trimmedName);

    formData.append(
      "productCode",
      editId ? productCode : nextProductCode
    );

    formData.append("groupId", groupId);
    formData.append("groupName", selectedGroup?.groupName || "");

    formData.append("taxId", taxId);
    formData.append("taxName", selectedTax?.taxName || "");
    formData.append("taxRate", selectedTax?.taxRate || 0);

    formData.append("unit", selectedUnit);
    formData.append("salesRate", Number(salesRate));
    formData.append("purchaseRate", Number(purchaseRate));

    formData.append(
      "addedBy",
      userData?.existingUser._id || ""
    );

    formData.append(
      "addedByName",
      userData?.existingUser.name || ""
    );

    // Append image only if selected
    if (productImage) {
      formData.append("productImage", productImage);
    }

    // -----------------------------
    // Update existing product
    // -----------------------------
    if (editId) {

      try {
        setLoader(true)
        const updatedResponse = await updateProductAPI(
          formData,
          editId
        );

        if (updatedResponse.status === 200) {

          toast.success("Product updated successfully");

          handleCloseModal();

          getAllProducts();

        }

      } catch (error) {

        console.error(
          "Error updating product:",
          error.response?.data || error
        );

        toast.error(
          error.response?.data?.message ||
          "Error updating product"
        );

      }
      finally{
        setLoader(false)
      }

    }

    // -----------------------------
    // Add new product
    // -----------------------------
    else {

      try {
        setLoader(true)
        const addedResponse = await addProductAPI(formData);

        if (addedResponse.status === 201) {

          toast.success("Product added successfully");

          handleCloseModal();

          getAllProducts();

          getDistinctUnits()

        }

      } catch (error) {

        console.error(
          "Error adding product:",
          error.response?.data || error
        );

        toast.error(
          error.response?.data?.message ||
          "Error adding product"
        );

      }
      finally{
        setLoader(false)
      }

    }

  };

  // -----------------------------
  // Edit Product
  // -----------------------------
  const handleEdit = (product) => {
    console.log("Product : ", product)
    setEditId(product._id);

    setProductName(product.productName || "");
    setProductCode(product.productCode || "");

    setGroupId(
      product.groupId?._id ||
      product.groupId ||
      product.group?._id ||
      ""
    );

    setTaxId(
      product.taxId?._id ||
      product.taxId ||
      product.tax?._id ||
      ""
    );

    setGroupSearch(product.groupName || "")
    setTaxSearch(product.taxName)

    setUnitSearch(product.unit || "");
    setUnit(product.unit || "");
    setSalesRate(product.salesRate ?? "");
    setPurchaseRate(product.purchaseRate ?? "");
    setUploadedProductImage(product.productImage)

    console.log("Image URL : ", `${axiosInstance.defaults.baseURL}${uploadedProductImage}`);
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // -----------------------------
  // Delete Product
  // -----------------------------
  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: "Delete Product?",
      text: "Are you sure you want to delete this product?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#14532D",
      cancelButtonColor: "#6c757d",
      confirmButtonText: "Yes, Delete",
      cancelButtonText: "Cancel",
    });

    if (result.isConfirmed) {
      try {
        setLoader(true)
        const response = await deleteProductAPI(id);

        if (response.status === 200) {
          toast.success("Product deleted successfully");

          if (editId === id) {
            handleCancel();
          }

          getAllProducts();
        }
      } catch (error) {
        console.error(
          "Error deleting product:",
          error.response?.data || error
        );

        toast.error(
          error.response?.data?.error ||
          "Error deleting product"
        );
      }
      finally{
        setLoader(false)
      }
    }
  };

  // Search
  const filteredProducts = products.filter((product) => {
    const search = searchTerm.toLowerCase();

    return (
      product.productName?.toLowerCase().includes(search) ||
      product.productCode?.toLowerCase().includes(search) ||
      product.groupName?.toLowerCase().includes(search) ||
      product.taxName?.toLowerCase().includes(search)
    );
  });

  // Pagination
  const totalPages = Math.ceil(
    filteredProducts.length / recordsPerPage
  );

  const indexOfLastRecord = currentPage * recordsPerPage;
  const indexOfFirstRecord = indexOfLastRecord - recordsPerPage;

  const currentProducts = filteredProducts.slice(
    indexOfFirstRecord,
    indexOfLastRecord
  );

  const handleSearch = (value) => {
    setSearchTerm(value);
    setCurrentPage(1);
  };

  const filteredGroups = groups.filter((group) =>
    group.groupName
      .toLowerCase()
      .includes(groupSearch.toLowerCase())
  );

  const filteredTaxes = taxes.filter((tax) =>
    `${tax.taxName} ${tax.taxRate}%`
      .toLowerCase()
      .includes(taxSearch.toLowerCase())
  );

  const handleOpenModal = () => {
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    handleCancel();
    setProductImage(null);
    setImagePreview("");
    setUploadedProductImage(null)
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select a valid image file");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      alert("Image size should not exceed 2MB");
      return;
    }

    setProductImage(file);
    setImagePreview(URL.createObjectURL(file));
  };

  // -----------------------------
  // Render
  // -----------------------------
  return (
    <>
    {loader && (<StoreXLoader/>)}
      <Navbar />
      <div className="product-master-container">

        {/* Header */}
        <div className="product-master-header">
          <div>
            <h2>
              <i className="bi bi-box-seam me-2"></i>
              Product Master
            </h2>

            <p>
              Manage products, pricing, tax and units
            </p>
          </div>
        </div>

        {/* Product Form */}
        {/* <div className="product-form-card">

          <h5 className="product-section-title">
            <i className="bi bi-plus-circle me-2"></i>
            {editId ? "Edit Product" : "Add Product"}
          </h5>

          <form onSubmit={handleSubmit}>
            <div className="row g-3">

              <div className="col-md-4">
                <label className="form-label">
                  Product Name <span className="required">*</span>
                </label>

                <input
                  type="text"
                  className="form-control"
                  placeholder="Enter product name"
                  value={productName}
                  onChange={(e) =>
                    setProductName(e.target.value)
                  }
                />
              </div>

              <div className="col-md-4">
                <label className="form-label">
                  Product Code <span className="required">*</span>
                </label>

                <input
                  type="text"
                  className="form-control"
                  value={
                    editId ? productCode : nextProductCode
                  }
                  readOnly
                />
              </div>

              <div className="col-md-4">
                <label className="form-label">
                  Product Group <span className="required">*</span>
                </label>

                <input
                  type="text"
                  className="form-control"
                  placeholder="Search Group..."
                  value={groupSearch}
                  onChange={(e) => {
                    setGroupSearch(e.target.value);
                    setShowGroupResults(true);
                    setGroupId("");
                  }}
                  onFocus={() => setShowGroupResults(true)}
                />

                {showGroupResults && groupSearch.trim() !== "" && (
                  <ul
                    className="list-group position-absolute w-100"
                    style={{
                      zIndex: 1000,
                      maxHeight: "200px",
                      overflowY: "auto",
                    }}
                  >
                    {filteredGroups.length > 0 ? (
                      filteredGroups.map((group) => (
                        <li
                          key={group._id}
                          className="list-group-item list-group-item-action"
                          style={{ cursor: "pointer" }}
                          onClick={() => {
                            setGroupId(group._id);
                            setGroupSearch(group.groupName);
                            setShowGroupResults(false);
                          }}
                        >
                          {group.groupName}
                        </li>
                      ))
                    ) : (
                      <li className="list-group-item text-muted">
                        No groups found
                      </li>
                    )}
                  </ul>
                )}
              </div>

              <div className="col-md-3">
                <label className="form-label">
                  GST Name / Tax <span className="required">*</span>
                </label>

                <input
                  type="text"
                  className="form-control"
                  placeholder="Search Tax..."
                  value={taxSearch}
                  onChange={(e) => {
                    setTaxSearch(e.target.value);
                    setShowTaxResults(true);
                    setTaxId("");
                  }}
                  onFocus={() => setShowTaxResults(true)}
                />

                {showTaxResults && taxSearch.trim() !== "" && (
                  <ul
                    className="list-group position-absolute w-100"
                    style={{
                      zIndex: 1000,
                      maxHeight: "200px",
                      overflowY: "auto",
                    }}
                  >
                    {filteredTaxes.length > 0 ? (
                      filteredTaxes.map((tax) => (
                        <li
                          key={tax._id}
                          className="list-group-item list-group-item-action"
                          style={{ cursor: "pointer" }}
                          onClick={() => {
                            setTaxId(tax._id);
                            setTaxSearch(`${tax.taxName} (${tax.taxRate}%)`);
                            setShowTaxResults(false);
                          }}
                        >
                          {tax.taxName} ({tax.taxRate}%)
                        </li>
                      ))
                    ) : (
                      <li className="list-group-item text-muted">
                        No taxes found
                      </li>
                    )}
                  </ul>
                )}
              </div>

              <div className="col-md-3">
                <label className="form-label">
                  Unit <span className="required">*</span>
                </label>

                <input
                  type="number"
                  className="form-control"
                  placeholder="Enter unit"
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                />

              </div>

              <div className="col-md-3">
                <label className="form-label">
                  Sales Rate (₹) <span className="required">*</span>
                </label>

                <input
                  type="number"
                  className="form-control"
                  placeholder="Enter sales rate"
                  min="0"
                  step="0.01"
                  value={salesRate}
                  onChange={(e) =>
                    setSalesRate(e.target.value)
                  }
                />
              </div>

              <div className="col-md-3">
                <label className="form-label">
                  Purchase Rate (₹) <span className="required">*</span>
                </label>

                <input
                  type="number"
                  className="form-control"
                  placeholder="Enter purchase rate"
                  min="0"
                  step="0.01"
                  value={purchaseRate}
                  onChange={(e) =>
                    setPurchaseRate(e.target.value)
                  }
                />
              </div>

            </div>

            <div className="product-form-actions mt-4">

              {!editId && (
                <button
                  type="submit"
                  className="btn btn-success"
                >
                  <i className="bi bi-floppy me-2"></i>
                  Save Product
                </button>
              )}

              {editId && (
                <button
                  type="submit"
                  className="btn btn-warning"
                >
                  <i className="bi bi-pencil-square me-2"></i>
                  Update Product
                </button>
              )}

              <button
                type="button"
                className="btn btn-danger"
                onClick={handleCancel}
              >
                <i className="bi bi-arrow-counterclockwise me-2"></i>
                Cancel
              </button>

            </div>
          </form>
        </div> */}

        {/* Product List */}
        <div className="product-list-card">
          <div className="product-list-header">
            <div>
              <h5 className="product-section-title">
                <i className="bi bi-list-ul me-2"></i>
                Product List
              </h5>

              <p className="product-count">
                {products.length} product(s) added
              </p>
            </div>

            <div className="d-flex justify-content-between align-items-center gap-3 mb-4" >

              <div>
                <button
                  type="button"
                  className="btn btn-success"
                  onClick={handleOpenModal}
                >
                  <i className="bi bi-plus-circle me-2"></i>
                  Add Product
                </button>
                {showModal && (
                  <div
                    className="modal fade show d-block"
                    tabIndex="-1"
                    style={{ backgroundColor: "rgba(0,0,0,0.55)" }}
                  >
                    <div className="modal-dialog modal-xl modal-dialog-centered modal-dialog-scrollable">
                      <div className="modal-content product-modal">

                        {/* Modal Header */}
                        <div className="modal-header">
                          <div>
                            <h5 className="modal-title fw-bold">
                              <i className="bi bi-bag-plus me-2 text-success"></i>
                              {editId ? "Edit Product" : "Add Product"}
                            </h5>
                            <small className="text-muted">
                              Enter and manage product information
                            </small>
                          </div>

                          <button
                            type="button"
                            className="btn-close"
                            onClick={handleCloseModal}
                          ></button>
                        </div>

                        {/* Modal Body */}
                        <div className="modal-body p-4">

                          <form onSubmit={handleSubmit}>

                            <div className="row g-4">

                              {/* Product Image */}
                              <div className="col-md-4">

                                <label className="form-label fw-semibold">
                                  Product Image
                                </label>

                                <div className="product-image-upload">

                                  {imagePreview ? (
                                    <img
                                      src={imagePreview}
                                      alt="Product Preview"
                                      className="product-image-preview"
                                    />
                                  ) : uploadedProductImage ? (
                                    <img
                                      src={`${axiosInstance.defaults.baseURL}${uploadedProductImage}`}
                                      alt="Product Image"
                                      className="product-image-preview"
                                    />
                                  ) : (
                                    <div className="product-image-placeholder">
                                      <i className="bi bi-cloud-arrow-up"></i>
                                      <h6>Upload Product Image</h6>
                                      <small>JPG, PNG or WEBP (Max 2MB)</small>
                                    </div>
                                  )}
                                  <label
                                    htmlFor="productImage"
                                    className="btn btn-outline-success btn-sm mt-3"
                                  >
                                    <i className="bi bi-upload me-2"></i>
                                    Choose Image
                                  </label>

                                  <input
                                    type="file"
                                    id="productImage"
                                    accept="image/*"
                                    className="d-none"
                                    onChange={handleImageChange}
                                  />

                                  {imagePreview && (
                                    <button
                                      type="button"
                                      className="btn btn-sm btn-outline-danger ms-2 mt-3"
                                      onClick={() => {
                                        setProductImage(null);
                                        setImagePreview("");
                                        document.getElementById("productImage").value = "";
                                      }}
                                    >
                                      <i className="bi bi-trash me-1"></i>
                                      Remove
                                    </button>
                                  )}

                                </div>

                              </div>

                              {/* Product Details */}
                              <div className="col-md-8">

                                <div className="row g-3">

                                  {/* Product Name */}
                                  <div className="col-md-6">
                                    <label className="form-label">
                                      Product Name <span className="required">*</span>
                                    </label>

                                    <input
                                      type="text"
                                      className="form-control"
                                      placeholder="Enter product name"
                                      value={productName}
                                      onChange={(e) => setProductName(e.target.value)}
                                      required
                                    />
                                  </div>

                                  {/* Product Code */}
                                  <div className="col-md-6">
                                    <label className="form-label">
                                      Product Code <span className="required">*</span>
                                    </label>

                                    <input
                                      type="text"
                                      className="form-control"
                                      value={editId ? productCode : nextProductCode}
                                      readOnly
                                    />
                                  </div>

                                  {/* Product Group */}
                                  <div className="col-md-6 position-relative">
                                    <label className="form-label">
                                      Product Group <span className="required">*</span>
                                    </label>

                                    <input
                                      type="text"
                                      className="form-control"
                                      placeholder="Search Group..."
                                      value={groupSearch}
                                      onChange={(e) => {
                                        setGroupSearch(e.target.value);
                                        setShowGroupResults(true);
                                        setGroupId("");
                                      }}
                                      onFocus={() => setShowGroupResults(true)}
                                      required
                                    />

                                    {showGroupResults && groupSearch.trim() !== "" && (
                                      <ul className="list-group position-absolute w-100 product-dropdown z-3">
                                        {filteredGroups.length > 0 ? (
                                          filteredGroups.map((group) => (
                                            <li
                                              key={group._id}
                                              className="list-group-item list-group-item-action"
                                              onClick={() => {
                                                setGroupId(group._id);
                                                setGroupSearch(group.groupName);
                                                setShowGroupResults(false);
                                              }}
                                            >
                                              {group.groupName}
                                            </li>
                                          ))
                                        ) : (
                                          <li className="list-group-item text-muted">
                                            No groups found
                                          </li>
                                        )}
                                      </ul>
                                    )}
                                  </div>

                                  {/* Tax */}
                                  <div className="col-md-6 position-relative">
                                    <label className="form-label">
                                      GST Name / Tax <span className="required">*</span>
                                    </label>

                                    <input
                                      type="text"
                                      className="form-control"
                                      placeholder="Search Tax..."
                                      value={taxSearch}
                                      onChange={(e) => {
                                        setTaxSearch(e.target.value);
                                        setShowTaxResults(true);
                                        setTaxId("");
                                      }}
                                      onFocus={() => setShowTaxResults(true)}
                                      required
                                    />

                                    {showTaxResults && taxSearch.trim() !== "" && (
                                      <ul className="list-group position-absolute w-100 product-dropdown z-3">
                                        {filteredTaxes.length > 0 ? (
                                          filteredTaxes.map((tax) => (
                                            <li
                                              key={tax._id}
                                              className="list-group-item list-group-item-action"
                                              onClick={() => {
                                                setTaxId(tax._id);
                                                setTaxSearch(
                                                  `${tax.taxName} (${tax.taxRate}%)`
                                                );
                                                setShowTaxResults(false);
                                              }}
                                            >
                                              {tax.taxName} ({tax.taxRate}%)
                                            </li>
                                          ))
                                        ) : (
                                          <li className="list-group-item text-muted">
                                            No taxes found
                                          </li>
                                        )}
                                      </ul>
                                    )}
                                  </div>

                                  {/* Unit */}
                                  <div className="col-md-6">
                                    <label className="form-label">
                                      Unit <span className="required">*</span>
                                    </label>

                                    <div className="position-relative">

                                      <input
                                        type="text"
                                        className="form-control"
                                        placeholder="Search or select unit"
                                        value={isCustomUnit ? customUnit : unitSearch}
                                        maxLength={3}
                                        onChange={(e) => {
                                          const value = e.target.value;

                                          if (isCustomUnit) {
                                            setCustomUnit(value);
                                          } else {
                                            setUnitSearch(value);
                                            setUnit("");
                                            setShowUnitResults(true);
                                          }
                                        }}
                                        onFocus={() => {
                                          if (!isCustomUnit) {
                                            setShowUnitResults(true);
                                          }
                                        }}
                                      />

                                      {showUnitResults && !isCustomUnit && (
                                        <div
                                          className="position-absolute bg-white border rounded w-100 shadow-sm"
                                          style={{
                                            zIndex: 1000,
                                            maxHeight: "150px",
                                            overflowY: "auto"
                                          }}
                                        >

                                          {filteredUnits.map((u, index) => (
                                            <div
                                              key={index}
                                              className="p-2"
                                              style={{ cursor: "pointer" }}
                                              onClick={() => {
                                                setUnit(u);
                                                setUnitSearch(u);
                                                setShowUnitResults(false);
                                              }}
                                            >
                                              {u}
                                            </div>
                                          ))}

                                          <div
                                            className="p-2 text-primary border-top"
                                            style={{ cursor: "pointer" }}
                                            onClick={() => {
                                              setIsCustomUnit(true);
                                              setUnit("");
                                              setUnitSearch("");
                                              setCustomUnit("");
                                              setShowUnitResults(false);
                                            }}
                                          >
                                            + Add New Unit
                                          </div>

                                        </div>
                                      )}

                                      {isCustomUnit && (
                                        <div className="mt-2">
                                          <small className="text-muted">
                                            Enter a new unit (maximum 3 characters)
                                          </small>

                                          <button
                                            type="button"
                                            className="btn btn-sm btn-link text-danger p-0 ms-2"
                                            onClick={() => {
                                              setIsCustomUnit(false);
                                              setCustomUnit("");
                                              setUnitSearch("");
                                              setUnit("");
                                            }}
                                          >
                                            Cancel
                                          </button>
                                        </div>
                                      )}

                                    </div>
                                  </div>

                                  {/* Sales Rate */}
                                  <div className="col-md-6">
                                    <label className="form-label">
                                      Sales Rate (₹) <span className="required">*</span>
                                    </label>

                                    <input
                                      type="number"
                                      className="form-control"
                                      placeholder="Enter sales rate"
                                      min="0"
                                      step="0.01"
                                      value={salesRate}
                                      onChange={(e) => setSalesRate(e.target.value)}
                                      required
                                    />
                                  </div>

                                  {/* Purchase Rate */}
                                  <div className="col-md-6">
                                    <label className="form-label">
                                      Purchase Rate (₹) <span className="required">*</span>
                                    </label>

                                    <input
                                      type="number"
                                      className="form-control"
                                      placeholder="Enter purchase rate"
                                      min="0"
                                      step="0.01"
                                      value={purchaseRate}
                                      onChange={(e) => setPurchaseRate(e.target.value)}
                                      required
                                    />
                                  </div>

                                </div>
                              </div>

                            </div>

                            {/* Modal Footer */}
                            <div className="modal-footer mt-4 px-0 pb-0">

                              <button
                                type="button"
                                className="btn btn-outline-secondary"
                                onClick={handleCancel}
                              >
                                <i className="bi bi-arrow-counterclockwise me-2"></i>
                                Reset
                              </button>

                              <button
                                type="button"
                                className="btn btn-danger"
                                onClick={handleCloseModal}
                              >
                                Cancel
                              </button>

                              <button
                                type="submit"
                                className={`btn ${editId ? "btn-warning" : "btn-success"}`}
                              >
                                <i className="bi bi-floppy me-2"></i>
                                {editId ? "Update Product" : "Save Product"}
                              </button>

                            </div>

                          </form>
                        </div>

                      </div>
                    </div>
                  </div>
                )}
              </div>
              {/* Search */}
              <div className="product-search">
                <i className="bi bi-search"></i>

                <input
                  type="text"
                  placeholder="Search products..."
                  value={searchTerm}
                  onChange={(e) =>
                    handleSearch(e.target.value)
                  }
                />
              </div>
            </div>
          </div>

          {/* Table */}
          <div className="table-responsive">
            <table className="table product-table">

              <thead>
                <tr>
                  <th>Sl. No.</th>
                  <th>Product Code</th>
                  <th>Product Name</th>
                  <th>Group</th>
                  <th>GST / Tax</th>
                  <th>Unit</th>
                  <th>Sales Rate (₹)</th>
                  <th>Purchase Rate (₹)</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>

                {currentProducts.length > 0 ? (
                  currentProducts.map((product, index) => (
                    <tr key={product._id}>
                      <td>
                        {indexOfFirstRecord + index + 1}
                      </td>

                      <td>{product.productCode}</td>

                      <td>{product.productName}</td>

                      <td>
                        {product.groupName ||
                          product.groupId?.groupName ||
                          product.group?.groupName ||
                          "-"}
                      </td>

                      <td>
                        {product.taxName ||
                          product.taxId?.taxName ||
                          product.tax?.taxName ||
                          "-"}
                        {(product.taxRate ??
                          product.taxId?.taxRate ??
                          product.tax?.taxRate) != null &&
                          ` (${product.taxRate ??
                          product.taxId?.taxRate ??
                          product.tax?.taxRate
                          }%)`}
                      </td>

                      <td>{product.unit}</td>

                      <td className="text-end">
                        {Number(
                          product.salesRate
                        ).toFixed(2)}
                      </td>

                      <td className="text-end">
                        {Number(
                          product.purchaseRate
                        ).toFixed(2)}
                      </td>

                      <td>
                        <div className="product-action-buttons">

                          <button
                            className="btn btn-edit-product"
                            title="Edit"
                            onClick={() => {
                              setShowModal(true)
                              handleEdit(product)
                            }
                            }
                          >
                            <i className="bi bi-pencil-square"></i>
                          </button>

                          {/* <button
                            className="btn btn-delete-product"
                            title="Delete"
                            onClick={() =>
                              handleDelete(product._id)
                            }
                          >
                            <i className="bi bi-trash"></i>
                          </button> */}

                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr key="empty-product-row">
                    <td
                      colSpan="9"
                      className="product-empty-state"
                    >
                      <i className="bi bi-inbox"></i>

                      <p>
                        {searchTerm
                          ? "No matching products found"
                          : "No products added yet"}
                      </p>

                      <small>
                        Add your first product using the form above.
                      </small>
                    </td>
                  </tr>
                )}

              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {filteredProducts.length > 0 && (
            <div className="product-pagination">

              <span>
                Showing {indexOfFirstRecord + 1} to{" "}
                {Math.min(
                  indexOfLastRecord,
                  filteredProducts.length
                )}{" "}
                of {filteredProducts.length} products
              </span>

              <div className="pagination-buttons">

                <button
                  disabled={currentPage === 1}
                  onClick={() =>
                    setCurrentPage(currentPage - 1)
                  }
                >
                  <i className="bi bi-chevron-left"></i>
                </button>

                {Array.from(
                  { length: totalPages },
                  (_, index) => index + 1
                ).map((page) => (
                  <button
                    key={page}
                    className={
                      currentPage === page
                        ? "active"
                        : ""
                    }
                    onClick={() => setCurrentPage(page)}
                  >
                    {page}
                  </button>
                ))}

                <button
                  disabled={currentPage === totalPages}
                  onClick={() =>
                    setCurrentPage(currentPage + 1)
                  }
                >
                  <i className="bi bi-chevron-right"></i>
                </button>

              </div>
            </div>
          )}

        </div>
      </div>
      <Footer />
    </>
  );
};

export default ProductMaster;