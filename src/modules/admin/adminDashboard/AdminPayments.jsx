import { useEffect, useState } from "react";
import API from "../../../api/axiosInstance";
import "../../../assets/AdminPayments.css";

const AdminPayments = () => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedPayment, setSelectedPayment] = useState(null);

  const fetchPayments = async () => {
    try {
      setLoading(true);
      const response = await API.get("/eventoraBookings");
      setPayments(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error("Error fetching payments:", error);
      setPayments([]);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    fetchPayments();
  }, []);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(Number(amount) || 0);
  };

  const formatDate = (date) => {
    if (!date) return "N/A";
    const parsedDate = new Date(date);
    if (Number.isNaN(parsedDate.getTime())) return date;
    return parsedDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getPaymentStatus = (payment) => {
    return payment.paymentStatus || "Not Recorded";
  };

  const paidPayments = payments.filter(
    (payment) =>
      getPaymentStatus(payment).toLowerCase() === "paid" ||
      getPaymentStatus(payment).toLowerCase() === "successful",
  );

  const pendingPayments = payments.filter(
    (payment) => getPaymentStatus(payment).toLowerCase() === "pending",
  );

  const failedPayments = payments.filter(
    (payment) => getPaymentStatus(payment).toLowerCase() === "failed",
  );

  const totalRevenue = paidPayments.reduce(
    (total, payment) => total + Number(payment.totalPrice || 0),
    0,
  );

  const filteredPayments = payments.filter((payment) => {
    const searchValue = search.toLowerCase();
    const matchesSearch =
      payment.fullName?.toLowerCase().includes(searchValue) ||
      payment.email?.toLowerCase().includes(searchValue) ||
      String(payment.bookingId || "")
        .toLowerCase()
        .includes(searchValue) ||
      String(payment.transactionId || "")
        .toLowerCase()
        .includes(searchValue) ||
      payment.eventName?.toLowerCase().includes(searchValue);

    const matchesStatus =
      statusFilter === "All" ||
      getPaymentStatus(payment).toLowerCase() === statusFilter.toLowerCase();

    return matchesSearch && matchesStatus;
  });

  const getStatusClass = (status) => {
    const value = status.toLowerCase();
    if (value === "paid" || value === "successful") {
      return "paid";
    }

    if (value === "pending") {
      return "pending";
    }

    if (value === "failed") {
      return "failed";
    }

    if (value === "refunded") {
      return "refunded";
    }

    return "unknown";
  };

  return (
    <div className="admin-payments-page">
      <main className="admin-payments-main">
        <div className="admin-payments-header">
          <div>
            <span className="admin-payments-eyebrow">FINANCIAL OVERVIEW</span>

            <h2>Payments Management</h2>

            <p>
              Monitor transactions, track revenue, and manage payment records.
            </p>
          </div>

          <div className="admin-payments-header-icon">
            <i className="bi bi-credit-card-2-front"></i>
          </div>
        </div>

        <div className="admin-payments-stats">
          <div className="admin-payment-stat-card">
            <div className="admin-payment-stat-icon purple">
              <i className="bi bi-receipt"></i>
            </div>

            <div>
              <span>Total Transactions</span>
              <h3>{payments.length}</h3>
              <small>All payment records</small>
            </div>
          </div>

          <div className="admin-payment-stat-card">
            <div className="admin-payment-stat-icon green">
              <i className="bi bi-check-circle"></i>
            </div>

            <div>
              <span>Successful Payments</span>
              <h3>{paidPayments.length}</h3>
              <small>Paid transactions</small>
            </div>
          </div>

          <div className="admin-payment-stat-card">
            <div className="admin-payment-stat-icon orange">
              <i className="bi bi-clock-history"></i>
            </div>

            <div>
              <span>Pending Payments</span>
              <h3>{pendingPayments.length}</h3>
              <small>Awaiting payment</small>
            </div>
          </div>

          <div className="admin-payment-stat-card">
            <div className="admin-payment-stat-icon red">
              <i className="bi bi-x-circle"></i>
            </div>

            <div>
              <span>Failed Payments</span>
              <h3>{failedPayments.length}</h3>
              <small>Unsuccessful transactions</small>
            </div>
          </div>
        </div>

        <div className="admin-payments-revenue">
          <div className="admin-payments-revenue-icon">
            <i className="bi bi-wallet2"></i>
          </div>

          <div className="admin-payments-revenue-content">
            <span>Total Collected Revenue</span>

            <h3>{formatCurrency(totalRevenue)}</h3>

            <p>
              Revenue calculated from payments explicitly marked as paid or
              successful.
            </p>
          </div>

          <div className="admin-payments-revenue-decoration">
            <i className="bi bi-graph-up-arrow"></i>
          </div>
        </div>

        <div className="admin-payments-container">
          <div className="admin-payments-toolbar">
            <div>
              <h4>All Transactions</h4>
              <p>View and monitor customer payment records.</p>
            </div>

            <div className="admin-payments-controls">
              <div className="admin-payments-search">
                <i className="bi bi-search"></i>

                <input
                  type="text"
                  placeholder="Search transactions..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />

                {search && (
                  <button onClick={() => setSearch("")}>
                    <i className="bi bi-x-circle"></i>
                  </button>
                )}
              </div>

              <div className="admin-payments-filter">
                <i className="bi bi-funnel"></i>

                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="All">All Status</option>
                  <option value="Paid">Paid</option>
                  <option value="Pending">Pending</option>
                  <option value="Failed">Failed</option>
                  <option value="Refunded">Refunded</option>
                  <option value="Not Recorded">Not Recorded</option>
                </select>
              </div>
            </div>
          </div>

          <div className="admin-payments-table-wrapper">
            <table className="admin-payments-table">
              <thead>
                <tr>
                  <th>BOOKING ID</th>
                  <th>CUSTOMER</th>
                  <th>EVENT</th>
                  <th>PAYMENT METHOD</th>
                  <th>AMOUNT</th>
                  <th>PAYMENT DATE</th>
                  <th>STATUS</th>
                  <th>ACTION</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="8">
                      <div className="admin-payments-loading">
                        <div className="spinner-border"></div>
                        <p>Loading payment records...</p>
                      </div>
                    </td>
                  </tr>
                ) : filteredPayments.length > 0 ? (
                  filteredPayments.map((payment) => {
                    const status = getPaymentStatus(payment);

                    return (
                      <tr key={payment.id}>
                        <td>
                          <span className="admin-payment-booking-id">
                            #{payment.bookingId || payment.id}
                          </span>

                          <small className="admin-payment-transaction-id">
                            {payment.transactionId || "No transaction ID"}
                          </small>
                        </td>

                        <td>
                          <div className="admin-payment-customer">
                            <div className="admin-payment-avatar">
                              {payment.fullName
                                ? payment.fullName.charAt(0).toUpperCase()
                                : "U"}
                            </div>

                            <div>
                              <h6>{payment.fullName || "Unknown User"}</h6>
                              <span>{payment.email || "N/A"}</span>
                            </div>
                          </div>
                        </td>

                        <td>
                          <div className="admin-payment-event">
                            <h6>{payment.eventName || "N/A"}</h6>
                            <span>{payment.ticketType || "General"}</span>
                          </div>
                        </td>

                        <td>
                          <div className="admin-payment-method">
                            <i className="bi bi-credit-card"></i>
                            <span>
                              {payment.paymentMethod || "Not Recorded"}
                            </span>
                          </div>
                        </td>

                        <td>
                          <span className="admin-payment-amount">
                            {formatCurrency(payment.totalPrice)}
                          </span>
                        </td>

                        <td>
                          <span className="admin-payment-date">
                            {formatDate(payment.bookingDate)}
                          </span>
                        </td>

                        <td>
                          <span
                            className={`admin-payment-status ${getStatusClass(status)}`}
                          >
                            <span></span>
                            {status}
                          </span>
                        </td>

                        <td>
                          <button
                            className="admin-payment-view-btn"
                            title="View Payment"
                            onClick={() => setSelectedPayment(payment)}
                          >
                            <i className="bi bi-eye"></i>
                          </button>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan="8">
                      <div className="admin-payments-empty">
                        <div>
                          <i className="bi bi-credit-card-2-back"></i>
                        </div>

                        <h5>No Payment Records Found</h5>

                        <p>
                          No transactions match your current search or filter.
                        </p>

                        <button
                          onClick={() => {
                            setSearch("");
                            setStatusFilter("All");
                          }}
                        >
                          Clear Filters
                        </button>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="admin-payments-footer">
            <span>
              Showing <strong>{filteredPayments.length}</strong> of{" "}
              <strong>{payments.length}</strong> transactions
            </span>

            <span>
              <i className="bi bi-shield-check"></i>
              Payment records overview
            </span>
          </div>
        </div>
      </main>

      {selectedPayment && (
        <div
          className="admin-payment-modal-overlay"
          onClick={() => setSelectedPayment(null)}
        >
          <div
            className="admin-payment-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="admin-payment-modal-header">
              <div>
                <span>TRANSACTION DETAILS</span>
                <h4>Payment Information</h4>
              </div>

              <button onClick={() => setSelectedPayment(null)}>
                <i className="bi bi-x-lg"></i>
              </button>
            </div>

            <div className="admin-payment-modal-status">
              <span
                className={`admin-payment-status ${getStatusClass(
                  getPaymentStatus(selectedPayment),
                )}`}
              >
                <span></span>
                {getPaymentStatus(selectedPayment)}
              </span>
            </div>

            <div className="admin-payment-modal-section">
              <h5>
                <i className="bi bi-person-circle"></i>
                Customer Information
              </h5>

              <div className="admin-payment-modal-grid">
                <div>
                  <span>Full Name</span>
                  <h6>{selectedPayment.fullName || "N/A"}</h6>
                </div>

                <div>
                  <span>Email Address</span>
                  <h6>{selectedPayment.email || "N/A"}</h6>
                </div>

                <div>
                  <span>Phone Number</span>
                  <h6>{selectedPayment.phone || "N/A"}</h6>
                </div>

                <div>
                  <span>Booking ID</span>
                  <h6>#{selectedPayment.bookingId || selectedPayment.id}</h6>
                </div>
              </div>
            </div>

            <div className="admin-payment-modal-section">
              <h5>
                <i className="bi bi-calendar-event"></i>
                Event Information
              </h5>

              <div className="admin-payment-modal-grid">
                <div>
                  <span>Event Name</span>
                  <h6>{selectedPayment.eventName || "N/A"}</h6>
                </div>

                <div>
                  <span>Event Date</span>
                  <h6>{formatDate(selectedPayment.eventDate)}</h6>
                </div>

                <div>
                  <span>Ticket Type</span>
                  <h6>{selectedPayment.ticketType || "N/A"}</h6>
                </div>

                <div>
                  <span>Tickets</span>
                  <h6>{selectedPayment.tickets || 0}</h6>
                </div>
              </div>
            </div>

            <div className="admin-payment-modal-section">
              <h5>
                <i className="bi bi-wallet2"></i>
                Payment Information
              </h5>

              <div className="admin-payment-modal-grid">
                <div>
                  <span>Transaction ID</span>
                  <h6>{selectedPayment.transactionId || "Not Recorded"}</h6>
                </div>

                <div>
                  <span>Payment Method</span>
                  <h6>{selectedPayment.paymentMethod || "Not Recorded"}</h6>
                </div>

                <div>
                  <span>Payment Date</span>
                  <h6>{formatDate(selectedPayment.bookingDate)}</h6>
                </div>

                <div>
                  <span>Payment Status</span>
                  <h6>{getPaymentStatus(selectedPayment)}</h6>
                </div>
              </div>

              <div className="admin-payment-modal-total">
                <span>Total Amount</span>
                <strong>{formatCurrency(selectedPayment.totalPrice)}</strong>
              </div>
            </div>

            <div className="admin-payment-modal-footer">
              <button onClick={() => setSelectedPayment(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPayments;
