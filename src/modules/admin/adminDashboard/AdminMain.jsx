import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

import API from "../../../api/axiosInstance";
import "../../../assets/AdminMain.css";

const AdminMain = () => {
  const [events, setEvents] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const today = new Date();
  const todayDate = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");

  const formatPrice = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(Number(amount || 0));

  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    return new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      const [eventsResponse, bookingsResponse, usersResponse] =
        await Promise.all([
          API.get("/events"),
          API.get("/eventoraBookings"),
          API.get("/eventoraUser"),
        ]);

      const eventData = Array.isArray(eventsResponse.data)
        ? eventsResponse.data
        : [];

      const bookingData = Array.isArray(bookingsResponse.data)
        ? bookingsResponse.data
        : [];

      const userData = Array.isArray(usersResponse.data)
        ? usersResponse.data
        : [];

      const expiredEvents = eventData.filter(
        (event) =>
          event.date && event.date < todayDate && event.bookingOpen === true,
      );

      const updateResults = await Promise.allSettled(
        expiredEvents.map((event) =>
          API.patch(`/events/${event.id}`, {
            bookingOpen: false,
          }),
        ),
      );

      const updatedEvents = eventData.map((event) => {
        const index = expiredEvents.findIndex(
          (expiredEvent) => expiredEvent.id === event.id,
        );

        if (index !== -1 && updateResults[index].status === "fulfilled") {
          return updateResults[index].value.data;
        }

        return event;
      });

      setEvents(updatedEvents);
      setBookings(bookingData);
      setUsers(userData);
    } catch (error) {
      console.error("Dashboard loading error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const totalBookings = bookings.length;

  const confirmedBookings = bookings.filter(
    (booking) => booking.bookingStatus === "Confirmed",
  );

  const pendingBookings = bookings.filter(
    (booking) => booking.bookingStatus === "Pending",
  );

  const cancelledBookings = bookings.filter(
    (booking) => booking.bookingStatus === "Cancelled",
  );

  const confirmedCount = confirmedBookings.length;
  const pendingCount = pendingBookings.length;
  const cancelledCount = cancelledBookings.length;

  const totalEvents = events.length;

  const upcomingEvents = events.filter(
    (event) => event.date && event.date >= todayDate,
  );

  const expiredEvents = events.filter(
    (event) => event.date && event.date < todayDate,
  );

  const openBookings = events.filter(
    (event) =>
      event.bookingOpen === true && event.date && event.date >= todayDate,
  ).length;

  const totalUsers = users.length;

  const totalTickets = confirmedBookings.reduce(
    (total, booking) => total + Number(booking.tickets || 0),
    0,
  );

  const totalRevenue = confirmedBookings.reduce(
    (total, booking) => total + Number(booking.totalPrice || 0),
    0,
  );

  const monthlyRevenue = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(today.getFullYear(), today.getMonth() - 5 + index, 1);

    const revenue = confirmedBookings
      .filter((booking) => {
        if (!booking.bookingDate) return false;

        const bookingDate = new Date(booking.bookingDate);

        return (
          !isNaN(bookingDate.getTime()) &&
          bookingDate.getMonth() === date.getMonth() &&
          bookingDate.getFullYear() === date.getFullYear()
        );
      })
      .reduce((total, booking) => total + Number(booking.totalPrice || 0), 0);

    return {
      month: date.toLocaleString("en-IN", { month: "short" }),
      revenue,
    };
  });

  const bookingDistribution = [
    { name: "Confirmed", value: confirmedCount, color: "#10b981" },
    { name: "Pending", value: pendingCount, color: "#f59e0b" },
    { name: "Cancelled", value: cancelledCount, color: "#ec6477" },
  ];

  const categoryCounts = {};

  events.forEach((event) => {
    const category = event.category || "Other";
    categoryCounts[category] = (categoryCounts[category] || 0) + 1;
  });

  const categoryData = Object.entries(categoryCounts)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 6);

  // Top Performing Events
  const topEvents = events
    .map((event) => {
      const eventBookings = confirmedBookings.filter(
        (booking) => String(booking.eventId) === String(event.id),
      );

      const revenue = eventBookings.reduce(
        (total, booking) => total + Number(booking.totalPrice || 0),
        0,
      );

      const tickets = eventBookings.reduce(
        (total, booking) => total + Number(booking.tickets || 0),
        0,
      );

      return {
        ...event,
        revenue,
        tickets,
        bookingCount: eventBookings.length,
      };
    })
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5);

  // Recent Bookings
  const recentBookings = [...bookings]
    .sort((a, b) => new Date(b.bookingDate || 0) - new Date(a.bookingDate || 0))
    .slice(0, 5);

  // Recent Users
  const recentUsers = [...users]
    .sort((a, b) => Number(b.id || 0) - Number(a.id || 0))
    .slice(0, 5);

  // Upcoming Events
  const upcomingEventList = [...upcomingEvents]
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .slice(0, 4);

  const getStatusClass = (status) => {
    if (status === "Confirmed") return "confirmed";
    if (status === "Pending") return "pending";
    return "cancelled";
  };

  if (loading) {
    return (
      <div className="admin-main-loading">
        <div className="admin-main-spinner"></div>
        <p>Preparing your dashboard...</p>
      </div>
    );
  }

  return (
    <div className="admin-main-page">
      <main className="admin-main-content">
        <div className="admin-main-topbar">
          <div>
            <span className="admin-main-eyebrow">EVENTORA ADMINISTRATION</span>

            <h2>Dashboard Overview</h2>

            <p>
              Monitor your events, bookings, customers and business performance.
            </p>
          </div>

          <button
            className="admin-main-refresh-btn"
            onClick={fetchDashboardData}
          >
            <i className="bi bi-arrow-clockwise"></i>
            Refresh Data
          </button>
        </div>

        {/* Welcome Banner */}
        <section className="admin-main-welcome">
          <div className="admin-main-welcome-content">
            <span className="admin-main-welcome-tag">
              <i className="bi bi-stars"></i>
              YOUR EVENT MANAGEMENT SPACE
            </span>

            <h1>
              Welcome to <span>Eventora!</span>
            </h1>

            <p>
              Everything you need to manage successful events, track bookings
              and grow your event business — all in one place.
            </p>

            <div className="admin-main-welcome-actions">
              <Link
                to="/admin-dashboard/events"
                className="admin-main-primary-action"
              >
                <i className="bi bi-plus-circle"></i>
                Manage Events
              </Link>

              <Link
                to="/admin-dashboard/reports"
                className="admin-main-secondary-action"
              >
                View Reports
                <i className="bi bi-arrow-up-right"></i>
              </Link>
            </div>
          </div>

          <div className="admin-main-welcome-decoration">
            <div className="welcome-circle circle-one"></div>
            <div className="welcome-circle circle-two"></div>
            <i className="bi bi-calendar2-heart-fill"></i>
            <div className="welcome-floating-icon">
              <i className="bi bi-ticket-perforated-fill"></i>
            </div>
            <div className="welcome-floating-icon second">
              <i className="bi bi-graph-up-arrow"></i>
            </div>
          </div>
        </section>

        {/* Statistics */}
        <div className="admin-main-section-title">
          <div>
            <h3>Business Overview</h3>
            <p>Your platform performance at a glance</p>
          </div>
        </div>

        <section className="admin-main-stats">
          <div className="admin-main-stat-card">
            <div className="admin-main-stat-icon purple">
              <i className="bi bi-calendar-event"></i>
            </div>
            <span>Total Events</span>
            <h3>{totalEvents}</h3>
            <small>
              <i className="bi bi-calendar-check"></i>
              {upcomingEvents.length} upcoming events
            </small>
          </div>

          <div className="admin-main-stat-card">
            <div className="admin-main-stat-icon pink">
              <i className="bi bi-ticket-perforated"></i>
            </div>
            <span>Total Bookings</span>
            <h3>{totalBookings}</h3>
            <small>
              <i className="bi bi-check-circle"></i>
              {confirmedCount} confirmed
            </small>
          </div>

          <div className="admin-main-stat-card">
            <div className="admin-main-stat-icon green">
              <i className="bi bi-currency-rupee"></i>
            </div>
            <span>Total Revenue</span>
            <h3>{formatPrice(totalRevenue)}</h3>
            <small>
              <i className="bi bi-graph-up"></i>
              From confirmed bookings
            </small>
          </div>

          <div className="admin-main-stat-card">
            <div className="admin-main-stat-icon blue">
              <i className="bi bi-people"></i>
            </div>
            <span>Total Customers</span>
            <h3>{totalUsers}</h3>
            <small>
              <i className="bi bi-person-check"></i>
              Registered users
            </small>
          </div>

          <div className="admin-main-stat-card">
            <div className="admin-main-stat-icon orange">
              <i className="bi bi-hourglass-split"></i>
            </div>
            <span>Pending Bookings</span>
            <h3>{pendingCount}</h3>
            <small>
              <i className="bi bi-clock"></i>
              Awaiting confirmation
            </small>
          </div>

          <div className="admin-main-stat-card">
            <div className="admin-main-stat-icon cyan">
              <i className="bi bi-ticket-detailed"></i>
            </div>
            <span>Tickets Sold</span>
            <h3>{totalTickets}</h3>
            <small>
              <i className="bi bi-check2-all"></i>
              Confirmed tickets
            </small>
          </div>

          <div className="admin-main-stat-card">
            <div className="admin-main-stat-icon violet">
              <i className="bi bi-unlock"></i>
            </div>
            <span>Open Bookings</span>
            <h3>{openBookings}</h3>
            <small>
              <i className="bi bi-calendar2-check"></i>
              Events accepting bookings
            </small>
          </div>

          <div className="admin-main-stat-card">
            <div className="admin-main-stat-icon red">
              <i className="bi bi-calendar-x"></i>
            </div>
            <span>Expired Events</span>
            <h3>{expiredEvents.length}</h3>
            <small>
              <i className="bi bi-clock-history"></i>
              Past event dates
            </small>
          </div>
        </section>

        <div className="admin-main-section-title">
          <div>
            <h3>Analytics & Insights</h3>
            <p>Understand your business performance</p>
          </div>
        </div>

        <section className="admin-main-analytics-grid">
          <div className="admin-main-panel revenue-panel">
            <div className="admin-main-panel-header">
              <div>
                <h4>Revenue Analytics</h4>
                <p>Monthly confirmed booking revenue</p>
              </div>

              <span className="admin-main-panel-icon">
                <i className="bi bi-graph-up-arrow"></i>
              </span>
            </div>

            <div className="admin-main-revenue-highlight">
              <h2>{formatPrice(totalRevenue)}</h2>
              <span>Total earnings</span>
            </div>

            <div className="admin-main-chart">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlyRevenue}>
                  <defs>
                    <linearGradient
                      id="adminRevenueGradient"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="5%"
                        stopColor="#7952e8"
                        stopOpacity={0.25}
                      />
                      <stop offset="95%" stopColor="#7952e8" stopOpacity={0} />
                    </linearGradient>
                  </defs>

                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#eeeaf7"
                  />

                  <XAxis
                    dataKey="month"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#858198", fontSize: 12 }}
                  />

                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#858198", fontSize: 11 }}
                    tickFormatter={(value) => `₹${value}`}
                  />

                  <Tooltip
                    formatter={(value) => [formatPrice(value), "Revenue"]}
                  />

                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="#7952e8"
                    strokeWidth={3}
                    fill="url(#adminRevenueGradient)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="admin-main-panel">
            <div className="admin-main-panel-header">
              <div>
                <h4>Booking Distribution</h4>
                <p>Booking status breakdown</p>
              </div>

              <span className="admin-main-panel-icon pink-icon">
                <i className="bi bi-pie-chart"></i>
              </span>
            </div>

            <div className="admin-main-pie-chart">
              {totalBookings > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={bookingDistribution}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={65}
                      outerRadius={95}
                      paddingAngle={5}
                    >
                      {bookingDistribution.map((item) => (
                        <Cell key={item.name} fill={item.color} />
                      ))}
                    </Pie>

                    <Tooltip />
                    <Legend verticalAlign="bottom" iconType="circle" />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="admin-main-chart-empty">
                  <i className="bi bi-pie-chart"></i>
                  <p>No booking data available</p>
                </div>
              )}
            </div>

            <div className="admin-main-booking-breakdown">
              <div>
                <span className="dot green-dot"></span>
                Confirmed <strong>{confirmedCount}</strong>
              </div>

              <div>
                <span className="dot orange-dot"></span>
                Pending <strong>{pendingCount}</strong>
              </div>

              <div>
                <span className="dot red-dot"></span>
                Cancelled <strong>{cancelledCount}</strong>
              </div>
            </div>
          </div>
        </section>

        <section className="admin-main-secondary-grid">
          <div className="admin-main-panel">
            <div className="admin-main-panel-header">
              <div>
                <h4>Event Categories</h4>
                <p>Events across different categories</p>
              </div>
            </div>

            {categoryData.length > 0 ? (
              <div className="admin-main-category-list">
                {categoryData.map((category, index) => (
                  <div className="admin-main-category-item" key={category.name}>
                    <div className="admin-main-category-info">
                      <span className={`category-number category-${index}`}>
                        {String(index + 1).padStart(2, "0")}
                      </span>

                      <span>{category.name}</span>

                      <strong>{category.value}</strong>
                    </div>

                    <div className="admin-main-progress">
                      <div
                        style={{
                          width: `${
                            totalEvents > 0
                              ? (category.value / totalEvents) * 100
                              : 0
                          }%`,
                        }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="admin-main-chart-empty">
                No event categories available
              </div>
            )}
          </div>

          <div className="admin-main-panel">
            <div className="admin-main-panel-header">
              <div>
                <h4>Top Performing Events</h4>
                <p>Ranked by confirmed booking revenue</p>
              </div>

              <span className="admin-main-panel-icon">
                <i className="bi bi-trophy"></i>
              </span>
            </div>

            <div className="admin-main-top-events">
              {topEvents.length > 0 ? (
                topEvents.map((event, index) => (
                  <div className="admin-main-top-event" key={event.id}>
                    <span className="top-event-rank">{index + 1}</span>

                    <div className="top-event-info">
                      <h5>{event.title}</h5>
                      <span>
                        {event.tickets} tickets · {event.bookingCount} bookings
                      </span>
                    </div>

                    <strong>{formatPrice(event.revenue)}</strong>
                  </div>
                ))
              ) : (
                <div className="admin-main-chart-empty">
                  No confirmed event revenue yet
                </div>
              )}
            </div>
          </div>
        </section>

        <section className="admin-main-quick-actions">
          <div className="admin-main-section-title">
            <div>
              <h3>Quick Actions</h3>
              <p>Access your frequently used tools</p>
            </div>
          </div>

          <div className="admin-main-action-grid">
            <Link
              to="/admin-dashboard/events"
              className="admin-main-action-card"
            >
              <span className="action-purple">
                <i className="bi bi-calendar-plus"></i>
              </span>
              <div>
                <h5>Manage Events</h5>
                <p>Create and update events</p>
              </div>
              <i className="bi bi-arrow-up-right action-arrow"></i>
            </Link>

            <Link
              to="/admin-dashboard/users"
              className="admin-main-action-card"
            >
              <span className="action-pink">
                <i className="bi bi-people"></i>
              </span>
              <div>
                <h5>Manage Users</h5>
                <p>View registered customers</p>
              </div>
              <i className="bi bi-arrow-up-right action-arrow"></i>
            </Link>

            <Link
              to="/admin-dashboard/bookings"
              className="admin-main-action-card"
            >
              <span className="action-orange">
                <i className="bi bi-ticket-perforated"></i>
              </span>
              <div>
                <h5>Manage Bookings</h5>
                <p>Track customer bookings</p>
              </div>
              <i className="bi bi-arrow-up-right action-arrow"></i>
            </Link>

            <Link
              to="/admin-dashboard/reports"
              className="admin-main-action-card"
            >
              <span className="action-green">
                <i className="bi bi-bar-chart-line"></i>
              </span>
              <div>
                <h5>View Reports</h5>
                <p>Analyze business reports</p>
              </div>
              <i className="bi bi-arrow-up-right action-arrow"></i>
            </Link>
          </div>
        </section>

        <section className="admin-main-bottom-grid">
          <div className="admin-main-panel">
            <div className="admin-main-panel-header">
              <div>
                <h4>Recent Bookings</h4>
                <p>Latest booking activities</p>
              </div>

              <Link
                to="/admin-dashboard/bookings"
                className="admin-main-text-link"
              >
                View All
              </Link>
            </div>

            <div className="admin-main-recent-list">
              {recentBookings.length > 0 ? (
                recentBookings.map((booking) => (
                  <div className="admin-main-recent-item" key={booking.id}>
                    <div className="recent-booking-icon">
                      <i className="bi bi-ticket-perforated"></i>
                    </div>

                    <div className="recent-booking-info">
                      <h5>{booking.fullName || "Unknown Customer"}</h5>
                      <p>{booking.eventName || "Unknown Event"}</p>
                    </div>

                    <div className="recent-booking-right">
                      <strong>{formatPrice(booking.totalPrice)}</strong>

                      <span
                        className={`mini-status ${getStatusClass(booking.bookingStatus)}`}
                      >
                        {booking.bookingStatus}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="admin-main-chart-empty">
                  No bookings available
                </div>
              )}
            </div>
          </div>

          <div className="admin-main-panel">
            <div className="admin-main-panel-header">
              <div>
                <h4>Recently Registered Users</h4>
                <p>Latest customer registrations</p>
              </div>

              <Link
                to="/admin-dashboard/users"
                className="admin-main-text-link"
              >
                View All
              </Link>
            </div>

            <div className="admin-main-recent-list">
              {recentUsers.length > 0 ? (
                recentUsers.map((user) => (
                  <div className="admin-main-recent-item" key={user.id}>
                    <div className="recent-user-avatar">
                      {user.fullName?.charAt(0)?.toUpperCase() || "U"}
                    </div>

                    <div className="recent-booking-info">
                      <h5>{user.fullName || "Unknown User"}</h5>
                      <p>{user.email || "No email available"}</p>
                    </div>

                    <span className="recent-user-badge">
                      <i className="bi bi-check-circle-fill"></i>
                      User
                    </span>
                  </div>
                ))
              ) : (
                <div className="admin-main-chart-empty">
                  No registered users available
                </div>
              )}
            </div>
          </div>
        </section>

        <section className="admin-main-panel admin-main-upcoming-section">
          <div className="admin-main-panel-header">
            <div>
              <h4>Upcoming Events</h4>
              <p>Keep track of your next scheduled events</p>
            </div>

            <Link to="/admin-dashboard/events" className="admin-main-text-link">
              Manage Events
            </Link>
          </div>

          <div className="admin-main-upcoming-grid">
            {upcomingEventList.length > 0 ? (
              upcomingEventList.map((event) => (
                <div className="admin-main-upcoming-card" key={event.id}>
                  <div className="upcoming-event-image">
                    {event.image ? (
                      <img src={event.image} alt={event.title} />
                    ) : (
                      <i className="bi bi-calendar-event"></i>
                    )}

                    <span>{event.category || "Event"}</span>
                  </div>

                  <div className="upcoming-event-details">
                    <h5>{event.title}</h5>

                    <p>
                      <i className="bi bi-calendar3"></i>
                      {formatDate(event.date)}
                    </p>

                    <p>
                      <i className="bi bi-geo-alt"></i>
                      {event.location || "Location unavailable"}
                    </p>

                    <div className="upcoming-event-footer">
                      <strong>{formatPrice(event.price)}</strong>

                      <span
                        className={
                          event.bookingOpen
                            ? "upcoming-open"
                            : "upcoming-closed"
                        }
                      >
                        {event.bookingOpen ? "Booking Open" : "Booking Closed"}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="admin-main-chart-empty">
                No upcoming events available
              </div>
            )}
          </div>
        </section>

        <footer className="admin-main-footer">
          <span>
            Made with <i className="bi bi-heart-fill"></i> for better events.
          </span>
        </footer>
      </main>
    </div>
  );
};

export default AdminMain;
