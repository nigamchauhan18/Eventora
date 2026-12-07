import { useEffect, useState } from "react";
import API from "../../../api/axiosInstance";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

import "../../../assets/AdminReports.css";

const AdminReports = () => {
  const [bookings, setBookings] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  const COLORS = ["#7952e8", "#f59e0b", "#e76575"];

  const fetchReports = async () => {
    try {
      setLoading(true);
      const [bookingResponse, eventResponse] = await Promise.all([
        API.get("/eventoraBookings"),
        API.get("/events"),
      ]);
      setBookings(
        Array.isArray(bookingResponse.data) ? bookingResponse.data : [],
      );
      setEvents(Array.isArray(eventResponse.data) ? eventResponse.data : []);
    } catch (error) {
      console.error("Error fetching reports:", error);
      setBookings([]);
      setEvents([]);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    fetchReports();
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

  const getStatus = (booking) =>
    String(booking.bookingStatus || "Pending").toLowerCase();

  const totalBookings = bookings.length;

  const confirmedBookings = bookings.filter(
    (booking) => getStatus(booking) === "confirmed",
  );

  const pendingBookings = bookings.filter(
    (booking) => getStatus(booking) === "pending",
  );

  const cancelledBookings = bookings.filter(
    (booking) => getStatus(booking) === "cancelled",
  );

  const totalRevenue = confirmedBookings.reduce(
    (total, booking) => total + Number(booking.totalPrice || 0),
    0,
  );

  const totalTickets = confirmedBookings.reduce(
    (total, booking) => total + Number(booking.tickets || 0),
    0,
  );

  const bookingStatusData = [
    { name: "Confirmed", value: confirmedBookings.length },
    { name: "Pending", value: pendingBookings.length },
    { name: "Cancelled", value: cancelledBookings.length },
  ];

  const monthlyRevenueData = (() => {
    const months = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];

    const currentYear = new Date().getFullYear();

    const monthlyData = months.map((month, index) => ({
      month,
      revenue: 0,
      bookings: 0,
      monthIndex: index,
    }));

    confirmedBookings.forEach((booking) => {
      const date = new Date(booking.bookingDate);
      if (Number.isNaN(date.getTime()) || date.getFullYear() !== currentYear) {
        return;
      }
      const monthIndex = date.getMonth();
      monthlyData[monthIndex].revenue += Number(booking.totalPrice || 0);
      monthlyData[monthIndex].bookings += 1;
    });
    return monthlyData;
  })();

  const eventPerformanceData = (() => {
    return events
      .map((event) => {
        const eventBookings = confirmedBookings.filter(
          (booking) => String(booking.eventId) === String(event.id),
        );

        const revenue = eventBookings.reduce(
          (total, booking) => total + Number(booking.totalPrice || 0),
          0,
        );

        return {
          name:
            event.title?.length > 22
              ? event.title.substring(0, 22) + "..."
              : event.title || "Unknown Event",
          bookings: eventBookings.length,
          revenue,
        };
      })
      .filter((event) => event.bookings > 0)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);
  })();

  const recentBookings = [...bookings]
    .sort((a, b) => {
      const dateA = new Date(a.bookingDate || 0).getTime();
      const dateB = new Date(b.bookingDate || 0).getTime();

      return dateB - dateA;
    })
    .slice(0, 5);

  const getStatusClass = (status) => {
    const value = status.toLowerCase();

    if (value === "confirmed") return "confirmed";
    if (value === "cancelled") return "cancelled";

    return "pending";
  };

  return (
    <div className="admin-reports-page">
      <main className="admin-reports-main">
        <div className="admin-reports-header">
          <div>
            <span className="admin-reports-eyebrow">BUSINESS INSIGHTS</span>
            <h2>Reports & Analytics</h2>
            <p>Track your event performance, bookings, and revenue.</p>
          </div>
          <div className="admin-reports-header-actions">
            <button
              className="admin-reports-refresh-btn"
              onClick={fetchReports}
              disabled={loading}
            >
              <i className="bi bi-arrow-clockwise"></i>
              Refresh
            </button>
            <div className="admin-reports-header-icon">
              <i className="bi bi-bar-chart-line"></i>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="admin-reports-loading">
            <div className="spinner-border"></div>
            <p>Loading reports and analytics...</p>
          </div>
        ) : (
          <>
            <div className="admin-reports-stats">
              <div className="admin-report-stat-card">
                <div className="admin-report-stat-icon purple">
                  <i className="bi bi-calendar-check"></i>
                </div>

                <div>
                  <span>Total Bookings</span>
                  <h3>{totalBookings}</h3>
                  <small>All booking records</small>
                </div>
              </div>

              <div className="admin-report-stat-card">
                <div className="admin-report-stat-icon green">
                  <i className="bi bi-check-circle"></i>
                </div>

                <div>
                  <span>Confirmed Bookings</span>
                  <h3>{confirmedBookings.length}</h3>
                  <small>Successfully confirmed</small>
                </div>
              </div>

              <div className="admin-report-stat-card">
                <div className="admin-report-stat-icon orange">
                  <i className="bi bi-clock-history"></i>
                </div>

                <div>
                  <span>Pending Bookings</span>
                  <h3>{pendingBookings.length}</h3>
                  <small>Awaiting confirmation</small>
                </div>
              </div>

              <div className="admin-report-stat-card">
                <div className="admin-report-stat-icon red">
                  <i className="bi bi-x-circle"></i>
                </div>

                <div>
                  <span>Cancelled Bookings</span>
                  <h3>{cancelledBookings.length}</h3>
                  <small>Cancelled transactions</small>
                </div>
              </div>
            </div>

            <div className="admin-reports-revenue">
              <div className="admin-reports-revenue-icon">
                <i className="bi bi-wallet2"></i>
              </div>

              <div>
                <span>Total Confirmed Revenue</span>
                <h3>{formatCurrency(totalRevenue)}</h3>
                <p>
                  Generated from {confirmedBookings.length} confirmed bookings
                  and {totalTickets} tickets.
                </p>
              </div>

              <div className="admin-reports-revenue-decoration">
                <i className="bi bi-graph-up-arrow"></i>
              </div>
            </div>

            <div className="admin-reports-charts">
              <div className="admin-reports-chart-card admin-reports-revenue-chart">
                <div className="admin-reports-chart-header">
                  <div>
                    <h4>Monthly Revenue</h4>
                    <p>Revenue generated during {new Date().getFullYear()}</p>
                  </div>

                  <span className="admin-reports-chart-badge">
                    <i className="bi bi-graph-up"></i>
                    Revenue
                  </span>
                </div>

                <div className="admin-reports-chart">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={monthlyRevenueData}
                      margin={{
                        top: 15,
                        right: 10,
                        left: 10,
                        bottom: 5,
                      }}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        vertical={false}
                        stroke="#eeeaf5"
                      />

                      <XAxis
                        dataKey="month"
                        tick={{ fill: "#9692a6", fontSize: 11 }}
                        axisLine={false}
                        tickLine={false}
                      />

                      <YAxis
                        tickFormatter={(value) =>
                          value >= 1000 ? `₹${value / 1000}k` : `₹${value}`
                        }
                        tick={{ fill: "#9692a6", fontSize: 10 }}
                        axisLine={false}
                        tickLine={false}
                        width={65}
                      />

                      <Tooltip
                        formatter={(value) => [
                          formatCurrency(value),
                          "Revenue",
                        ]}
                        contentStyle={{
                          border: "1px solid #eeeaf5",
                          borderRadius: "10px",
                          fontSize: "12px",
                        }}
                      />

                      <Bar
                        dataKey="revenue"
                        fill="#7952e8"
                        radius={[6, 6, 0, 0]}
                        barSize={22}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="admin-reports-chart-card admin-reports-status-chart">
                <div className="admin-reports-chart-header">
                  <div>
                    <h4>Booking Status</h4>
                    <p>Overview of booking distribution</p>
                  </div>

                  <span className="admin-reports-chart-badge">
                    <i className="bi bi-pie-chart"></i>
                    Status
                  </span>
                </div>

                <div className="admin-reports-pie-wrapper">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={bookingStatusData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="45%"
                        innerRadius={55}
                        outerRadius={85}
                        paddingAngle={4}
                        stroke="none"
                      >
                        {bookingStatusData.map((entry, index) => (
                          <Cell key={entry.name} fill={COLORS[index]} />
                        ))}
                      </Pie>

                      <Tooltip
                        contentStyle={{
                          border: "1px solid #eeeaf5",
                          borderRadius: "10px",
                          fontSize: "12px",
                        }}
                      />

                      <Legend
                        verticalAlign="bottom"
                        iconType="circle"
                        wrapperStyle={{ fontSize: "11px" }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div className="admin-reports-status-summary">
                  <div>
                    <span className="purple-dot"></span>
                    Confirmed
                    <strong>{confirmedBookings.length}</strong>
                  </div>

                  <div>
                    <span className="orange-dot"></span>
                    Pending
                    <strong>{pendingBookings.length}</strong>
                  </div>

                  <div>
                    <span className="red-dot"></span>
                    Cancelled
                    <strong>{cancelledBookings.length}</strong>
                  </div>
                </div>
              </div>
            </div>

            <div className="admin-reports-chart-card admin-reports-events-chart">
              <div className="admin-reports-chart-header">
                <div>
                  <h4>Top Performing Events</h4>
                  <p>Events ranked by confirmed booking revenue</p>
                </div>

                <span className="admin-reports-chart-badge">
                  <i className="bi bi-trophy"></i>
                  Top Events
                </span>
              </div>

              {eventPerformanceData.length > 0 ? (
                <div className="admin-reports-top-events">
                  <ResponsiveContainer width="100%" height={270}>
                    <BarChart
                      data={eventPerformanceData}
                      layout="vertical"
                      margin={{
                        top: 5,
                        right: 30,
                        left: 15,
                        bottom: 5,
                      }}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        horizontal={false}
                        stroke="#eeeaf5"
                      />

                      <XAxis
                        type="number"
                        tickFormatter={(value) =>
                          value >= 1000 ? `₹${value / 1000}k` : `₹${value}`
                        }
                        tick={{ fill: "#9692a6", fontSize: 10 }}
                        axisLine={false}
                        tickLine={false}
                      />

                      <YAxis
                        type="category"
                        dataKey="name"
                        width={145}
                        tick={{ fill: "#5f5b70", fontSize: 10 }}
                        axisLine={false}
                        tickLine={false}
                      />

                      <Tooltip
                        formatter={(value) => [
                          formatCurrency(value),
                          "Revenue",
                        ]}
                        contentStyle={{
                          border: "1px solid #eeeaf5",
                          borderRadius: "10px",
                          fontSize: "12px",
                        }}
                      />

                      <Bar
                        dataKey="revenue"
                        fill="#ec4899"
                        radius={[0, 6, 6, 0]}
                        barSize={20}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="admin-reports-chart-empty">
                  <i className="bi bi-bar-chart"></i>
                  <p>No confirmed event revenue available yet.</p>
                </div>
              )}
            </div>

            <div className="admin-reports-table-container">
              <div className="admin-reports-table-header">
                <div>
                  <h4>Recent Booking Reports</h4>
                  <p>Latest booking activity across your events.</p>
                </div>

                <span className="admin-reports-record-count">
                  {recentBookings.length} Records
                </span>
              </div>

              <div className="admin-reports-table-wrapper">
                <table className="admin-reports-table">
                  <thead>
                    <tr>
                      <th>BOOKING ID</th>
                      <th>CUSTOMER</th>
                      <th>EVENT</th>
                      <th>BOOKING DATE</th>
                      <th>TICKETS</th>
                      <th>AMOUNT</th>
                      <th>STATUS</th>
                    </tr>
                  </thead>

                  <tbody>
                    {recentBookings.length > 0 ? (
                      recentBookings.map((booking) => (
                        <tr key={booking.id}>
                          <td>
                            <span className="admin-report-booking-id">
                              #{booking.bookingId || booking.id}
                            </span>
                          </td>

                          <td>
                            <div className="admin-report-customer">
                              <div className="admin-report-avatar">
                                {booking.fullName
                                  ? booking.fullName.charAt(0).toUpperCase()
                                  : "U"}
                              </div>

                              <div>
                                <h6>{booking.fullName || "Unknown"}</h6>
                                <span>{booking.email || "N/A"}</span>
                              </div>
                            </div>
                          </td>

                          <td>
                            <span className="admin-report-event-name">
                              {booking.eventName || "N/A"}
                            </span>
                          </td>

                          <td>{formatDate(booking.bookingDate)}</td>

                          <td>
                            <span className="admin-report-ticket-count">
                              {booking.tickets || 0}
                            </span>
                          </td>

                          <td>
                            <strong className="admin-report-amount">
                              {formatCurrency(booking.totalPrice)}
                            </strong>
                          </td>

                          <td>
                            <span
                              className={`admin-report-status ${getStatusClass(
                                getStatus(booking),
                              )}`}
                            >
                              <span></span>
                              {booking.bookingStatus || "Pending"}
                            </span>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="7">
                          <div className="admin-reports-table-empty">
                            <i className="bi bi-inbox"></i>
                            <p>No booking reports available.</p>
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              <div className="admin-reports-table-footer">
                <span>
                  Showing <strong>{recentBookings.length}</strong> recent
                  records out of <strong>{totalBookings}</strong> bookings
                </span>

                <span>
                  <i className="bi bi-shield-check"></i>
                  Reports generated from booking records
                </span>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
};

export default AdminReports;
