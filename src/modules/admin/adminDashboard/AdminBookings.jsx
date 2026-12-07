import { useEffect, useState } from "react";
import API from "../../../api/axiosInstance";
import "../../../assets/AdminBookings.css";
import { toast } from "react-toastify";

const AdminBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [showViewModal, setShowViewModal] = useState(false);

  const fetchBookings = async () => {
    try {
      const response = await API.get("/eventoraBookings");
      setBookings(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error("Error fetching bookings:", error);
      toast.error("Failed to fetch bookings.");
      setBookings([]);
    }
  };
  useEffect(() => {
    fetchBookings();
  }, []);

  const totalBookings = bookings.length;

  const confirmedBookings = bookings.filter((booking) =>
    booking.bookingStatus?.toLowerCase() === "confirmed",
  ).length;

  const pendingBookings = bookings.filter((booking) =>
    booking.bookingStatus?.toLowerCase() === "pending",
  ).length;

  const cancelledBookings = bookings.filter((booking) =>
    booking.bookingStatus?.toLowerCase() === "cancelled",
  ).length;

  const totalRevenue = bookings.filter((booking) =>
    booking.bookingStatus?.toLowerCase() === "confirmed")
    .reduce((total, booking) => total + (Number(booking.totalPrice) || 0), 0);

  const filteredBookings = bookings.filter((booking) => {
    const searchValue = search.toLowerCase().trim();

    const matchesSearch =
      booking.fullName?.toLowerCase().includes(searchValue) ||
      booking.email?.toLowerCase().includes(searchValue) ||
      booking.eventName?.toLowerCase().includes(searchValue) ||
      booking.bookingId?.toString().includes(searchValue);

    const matchesStatus =
      statusFilter === "All" ||
      booking.bookingStatus?.toLowerCase() === statusFilter.toLowerCase();

    return matchesSearch && matchesStatus;
  });

  const handleUpdateStatus = async (booking, newStatus) => {
    const action = newStatus === "Confirmed" ? "confirm" : "cancel";

    const confirmAction = window.confirm(`Are you sure you want to ${action} this booking?`);
    if (!confirmAction) return;

    try {
      await API.patch(`/eventoraBookings/${booking.id}`, {
        bookingStatus: newStatus,
        paymentStatus: "Paid",
      });

      setBookings((prevBookings) =>
        prevBookings.map((item) =>
          item.id === booking.id ? { ...item, bookingStatus: newStatus } : item,
        ),
      );

      setSelectedBooking((prevBooking) =>
        prevBooking?.id === booking.id
          ? { ...prevBooking, bookingStatus: newStatus }
          : prevBooking,
      );

      toast.success(`Booking ${newStatus.toLowerCase()} successfully!`);
    } catch (error) {
      console.error("Error updating booking:", error);
      toast.error("Failed to update booking status.");
    }
  };

  const handleViewBooking = (booking) => {
    setSelectedBooking(booking);
    setShowViewModal(true);
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(Number(amount) || 0);
  };

  const formatDate = (date) => {
    if (!date) return "N/A";
    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatBookingDate = (date) => {
    if (!date) return "N/A";
    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getStatusClass = (status) => {
    switch (status?.toLowerCase()) {
      case "confirmed":
        return "confirmed";

      case "pending":
        return "pending";

      case "cancelled":
        return "cancelled";

      default:
        return "pending";
    }
  };

  return (
    <div className="admin-bookings-page">
      <main className="admin-bookings-main">
        <div className="admin-bookings-header">
          <div>
            <span className="admin-bookings-eyebrow">BOOKING MANAGEMENT</span>
            <h2>Manage Bookings</h2>
            <p>
              Monitor customer bookings and manage ticket reservations across
              all your events.
            </p>
          </div>
          <div className="admin-bookings-header-icon">
            <i className="bi bi-ticket-perforated-fill"></i>
          </div>
        </div>

        <div className="admin-bookings-stats">
          <div className="admin-booking-stat-card">
            <div className="admin-booking-stat-icon purple">
              <i className="bi bi-ticket-detailed-fill"></i>
            </div>
            <div>
              <span>Total Bookings</span>
              <h3>{totalBookings}</h3>
              <small>All customer reservations</small>
            </div>
          </div>
          <div className="admin-booking-stat-card">
            <div className="admin-booking-stat-icon green">
              <i className="bi bi-check-circle-fill"></i>
            </div>
            <div>
              <span>Confirmed</span>
              <h3>{confirmedBookings}</h3>
              <small>Successfully confirmed</small>
            </div>
          </div>
          <div className="admin-booking-stat-card">
            <div className="admin-booking-stat-icon orange">
              <i className="bi bi-clock-fill"></i>
            </div>
            <div>
              <span>Pending</span>
              <h3>{pendingBookings}</h3>
              <small>Awaiting confirmation</small>
            </div>
          </div>
          <div className="admin-booking-stat-card">
            <div className="admin-booking-stat-icon red">
              <i className="bi bi-x-circle-fill"></i>
            </div>
            <div>
              <span>Cancelled</span>
              <h3>{cancelledBookings}</h3>
              <small>Cancelled reservations</small>
            </div>
          </div>
        </div>
        <div className="admin-bookings-revenue">
          <div className="admin-bookings-revenue-icon">
            <i className="bi bi-wallet2"></i>
          </div>

          <div>
            <span>Total Confirmed Revenue</span>
            <h3>{formatCurrency(totalRevenue)}</h3>
            <p>Revenue from confirmed bookings only.</p>
          </div>

          <div className="admin-bookings-revenue-decoration">
            <i className="bi bi-graph-up-arrow"></i>
          </div>
        </div>

        <div className="admin-bookings-container">
          <div className="admin-bookings-toolbar">
            <div>
              <h4>All Bookings</h4>
              <p>Review and manage customer reservations.</p>
            </div>

            <div className="admin-bookings-controls">
              <div className="admin-bookings-search">
                <i className="bi bi-search"></i>

                <input
                  type="text"
                  placeholder="Search booking, customer, event..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />

                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch("")}
                    title="Clear search"
                  >
                    <i className="bi bi-x-circle-fill"></i>
                  </button>
                )}
              </div>

              <div className="admin-bookings-filter">
                <i className="bi bi-funnel"></i>

                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="All">All Status</option>
                  <option value="Pending">Pending</option>
                  <option value="Confirmed">Confirmed</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>
            </div>
          </div>

          <div className="admin-bookings-table-wrapper">
            <table className="admin-bookings-table">
              <thead>
                <tr>
                  <th>BOOKING ID</th>
                  <th>CUSTOMER</th>
                  <th>EVENT DETAILS</th>
                  <th>TICKETS</th>
                  <th>AMOUNT</th>
                  <th>STATUS</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>

              <tbody>
                {filteredBookings.length > 0 ? (
                  filteredBookings.map((booking) => (
                    <tr key={booking.id}>
                      <td>
                        <span className="admin-booking-id">
                          #{booking.bookingId}
                        </span>

                        <small className="admin-booking-date">
                          {formatDate(booking.bookingDate)}
                        </small>
                      </td>

                      <td>
                        <div className="admin-booking-customer">
                          <div className="admin-booking-avatar">
                            {booking.fullName
                              ?.trim()
                              .split(" ")
                              .filter(Boolean)
                              .slice(0, 2)
                              .map((word) => word[0])
                              .join("")
                              .toUpperCase() || "U"}
                          </div>

                          <div>
                            <h6>{booking.fullName || "N/A"}</h6>
                            <span>{booking.email || "N/A"}</span>
                          </div>
                        </div>
                      </td>

                      <td>
                        <div className="admin-booking-event">
                          <h6>{booking.eventName || "N/A"}</h6>

                          <span>
                            <i className="bi bi-calendar3"></i>
                            {formatDate(booking.eventDate)}
                          </span>

                          <span>
                            <i className="bi bi-geo-alt"></i>
                            {booking.eventLocation || "N/A"}
                          </span>
                        </div>
                      </td>
                      <td>
                        <div className="admin-booking-ticket">
                          <strong>{booking.tickets || 0}</strong>
                          <span>{booking.ticketType || "Standard"}</span>
                        </div>
                      </td>

                      <td>
                        <span className="admin-booking-amount">
                          {formatCurrency(booking.totalPrice)}
                        </span>
                      </td>

                      <td>
                        <span
                          className={`admin-booking-status ${getStatusClass(
                            booking.bookingStatus,
                          )}`}
                        >
                          <span></span>
                          {booking.bookingStatus || "Pending"}
                        </span>
                      </td>

                      <td>
                        <div className="admin-booking-actions">
                          <button
                            className="admin-booking-view-btn"
                            title="View Details"
                            onClick={() => handleViewBooking(booking)}
                          >
                            <i className="bi bi-eye"></i>
                          </button>

                          {booking.bookingStatus?.toLowerCase() ===
                            "pending" && (
                            <>
                              <button
                                className="admin-booking-confirm-btn"
                                title="Confirm Booking"
                                onClick={() =>
                                  handleUpdateStatus(booking, "Confirmed")
                                }
                              >
                                <i className="bi bi-check-lg"></i>
                              </button>

                              <button
                                className="admin-booking-cancel-btn"
                                title="Cancel Booking"
                                onClick={() =>
                                  handleUpdateStatus(booking, "Cancelled")
                                }
                              >
                                <i className="bi bi-x-lg"></i>
                              </button>
                            </>
                          )}

                          {booking.bookingStatus?.toLowerCase() ===
                            "confirmed" && (
                            <button
                              className="admin-booking-cancel-btn"
                              title="Cancel Booking"
                              onClick={() =>
                                handleUpdateStatus(booking, "Cancelled")
                              }
                            >
                              <i className="bi bi-x-lg"></i>
                            </button>
                          )}

                          {booking.bookingStatus?.toLowerCase() ===
                            "cancelled" && (
                            <span className="admin-booking-no-action">
                              Completed
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7">
                      <div className="admin-bookings-empty">
                        <div>
                          <i className="bi bi-ticket-perforated"></i>
                        </div>

                        <h5>No Bookings Found</h5>

                        <p>
                          {search || statusFilter !== "All"
                            ? "Try changing your search or status filter."
                            : "No customer bookings are available yet."}
                        </p>

                        {(search || statusFilter !== "All") && (
                          <button
                            onClick={() => {
                              setSearch("");
                              setStatusFilter("All");
                            }}
                          >
                            Clear Filters
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="admin-bookings-footer">
            <span>
              Showing <strong>{filteredBookings.length}</strong> of{" "}
              <strong>{totalBookings}</strong> bookings
            </span>

            <span>
              <i className="bi bi-shield-check"></i>
              Secure booking management
            </span>
          </div>
        </div>

        {showViewModal && selectedBooking && (
          <div
            className="admin-bookings-modal-overlay"
            onClick={() => setShowViewModal(false)}
          >
            <div
              className="admin-bookings-modal"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="admin-bookings-modal-header">
                <div>
                  <h4>Booking Details</h4>
                  <p>Booking ID: #{selectedBooking.bookingId}</p>
                </div>

                <button onClick={() => setShowViewModal(false)}>
                  <i className="bi bi-x-lg"></i>
                </button>
              </div>

              <div className="admin-bookings-modal-status">
                <span
                  className={`admin-booking-status ${getStatusClass(
                    selectedBooking.bookingStatus,
                  )}`}
                >
                  <span></span>
                  {selectedBooking.bookingStatus}
                </span>
              </div>

              <div className="admin-bookings-modal-section">
                <h5>
                  <i className="bi bi-calendar-event"></i>
                  Event Information
                </h5>

                <div className="admin-bookings-modal-grid">
                  <div>
                    <span>Event Name</span>
                    <h6>{selectedBooking.eventName || "N/A"}</h6>
                  </div>

                  <div>
                    <span>Event ID</span>
                    <h6>#{selectedBooking.eventId || "N/A"}</h6>
                  </div>

                  <div>
                    <span>Event Date</span>
                    <h6>{formatDate(selectedBooking.eventDate)}</h6>
                  </div>

                  <div>
                    <span>Event Time</span>
                    <h6>{selectedBooking.eventTime || "N/A"}</h6>
                  </div>

                  <div>
                    <span>Venue</span>
                    <h6>{selectedBooking.venue || "N/A"}</h6>
                  </div>

                  <div>
                    <span>Location</span>
                    <h6>{selectedBooking.eventLocation || "N/A"}</h6>
                  </div>
                </div>
              </div>

              <div className="admin-bookings-modal-section">
                <h5>
                  <i className="bi bi-person-circle"></i>
                  Customer Information
                </h5>

                <div className="admin-bookings-modal-grid">
                  <div>
                    <span>Full Name</span>
                    <h6>{selectedBooking.fullName || "N/A"}</h6>
                  </div>

                  <div>
                    <span>Email Address</span>
                    <h6>{selectedBooking.email || "N/A"}</h6>
                  </div>

                  <div>
                    <span>Phone Number</span>
                    <h6>{selectedBooking.phone || "N/A"}</h6>
                  </div>

                  <div>
                    <span>Ticket Type</span>
                    <h6>{selectedBooking.ticketType || "N/A"}</h6>
                  </div>
                </div>
              </div>

              <div className="admin-bookings-modal-section">
                <h5>
                  <i className="bi bi-receipt"></i>
                  Booking Summary
                </h5>

                <div className="admin-bookings-payment">
                  <div>
                    <span>Number of Tickets</span>
                    <strong>{selectedBooking.tickets || 0}</strong>
                  </div>

                  <div>
                    <span>Price Per Ticket</span>
                    <strong>
                      {formatCurrency(selectedBooking.pricePerTicket)}
                    </strong>
                  </div>

                  <div>
                    <span>Booking Date</span>
                    <strong>
                      {formatBookingDate(selectedBooking.bookingDate)}
                    </strong>
                  </div>

                  <div className="admin-bookings-total">
                    <span>Total Amount</span>
                    <strong>
                      {formatCurrency(selectedBooking.totalPrice)}
                    </strong>
                  </div>
                </div>
              </div>

              <div className="admin-bookings-modal-footer">
                {selectedBooking.bookingStatus?.toLowerCase() === "pending" && (
                  <>
                    <button
                      className="admin-booking-modal-confirm"
                      onClick={() =>
                        handleUpdateStatus(selectedBooking, "Confirmed")
                      }
                    >
                      <i className="bi bi-check-circle"></i>
                      Confirm Booking
                    </button>
                    <button
                      className="admin-booking-modal-cancel"
                      onClick={() =>
                        handleUpdateStatus(selectedBooking, "Cancelled")
                      }
                    >
                      <i className="bi bi-x-circle"></i>
                      Cancel Booking
                    </button>
                  </>
                )}

                {selectedBooking.bookingStatus?.toLowerCase() ===
                  "confirmed" && (
                  <button
                    className="admin-booking-modal-cancel"
                    onClick={() =>
                      handleUpdateStatus(selectedBooking, "Cancelled")
                    }
                  >
                    <i className="bi bi-x-circle"></i>
                    Cancel Booking
                  </button>
                )}

                <button
                  className="admin-booking-modal-close"
                  onClick={() => setShowViewModal(false)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default AdminBookings;
