import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import "../../../assets/MainPage.css";
import EventsCategories from "./EventsCategories";
import BookingGraph from "./BookingGraph";
import API from "../../../api/axiosInstance";

const MainPage = () => {
  const [events, setEvents] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [wishlists, setWishlists] = useState([]);
  const [user, setUser] = useState({});
  const [loading, setLoading] = useState(true);

  const fetchUserDetails = async () => {
    try {
      const response = await API.get("/eventoraLogin");
      setUser(response.data[0] || {});
    } catch (error) {
      console.error("Error fetching user details:", error);
      setUser({});
    }
  };
  
  const fetchEvents = async () => {
    try {
      const response = await API.get("/events");
      setEvents(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error("Error fetching events:", error);
      setEvents([]);
    }
  };

  const fetchBookings = async () => {
    try {
      const response = await API.get("/eventoraBookings");
      setBookings(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error("Error fetching bookings:", error);
      setBookings([]);
    }
  };

  const fetchWishlist = async () => {
    try {
      const response = await API.get("/wishlist");
      setWishlists(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error("Error fetching wishlist:", error);
      setWishlists([]);
    }
  };

  useEffect(() => {
    const loadDashboardData = async () => {
      setLoading(true);
      try {
        await Promise.all([fetchEvents(), fetchBookings(), fetchWishlist(), fetchUserDetails()]);
      } finally {
        setLoading(false);
      }
    };
    loadDashboardData();
  }, []);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const formatDate = (date) => {
    if (!date) return "Date not available";
    const eventDate = new Date(date + "T00:00:00");
    if (isNaN(eventDate.getTime())) {
      return "Date not available";
    }
    return eventDate.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const upcomingEventsData = events.filter((event) => {
      if (!event.date) return false;
      const eventDate = new Date(event.date + "T00:00:00");
      return !isNaN(eventDate.getTime()) && eventDate >= today;
    }).sort((a, b) => new Date(a.date) - new Date(b.date));

  const featuredEvents = upcomingEventsData.slice(0, 3);

  const upcomingEvents = upcomingEventsData.slice(0, 3).map((event) => {
    const eventDate = new Date(event.date + "T00:00:00");
    return {
      ...event,
      day: String(eventDate.getDate()).padStart(2, "0"),
      month: eventDate
        .toLocaleDateString("en-IN", { month: "short" })
        .toUpperCase(),
      formattedDate: formatDate(event.date),
    };
  });

  const categories = [
    ...new Map(
      events
        .filter((event) => event.category)
        .map((event) => [event.category.toLowerCase(), event.category]),
    ).values(),
  ].map((name) => {
    const categoryIcons = {
      music: { icon: "bi-music-note-beamed", color: "pink" },
      technology: { icon: "bi-cpu", color: "purple" },
      business: { icon: "bi-briefcase", color: "orange" },
      "art & culture": { icon: "bi-palette", color: "green" },
      wedding: { icon: "bi-heart", color: "pink" },
      "food & drink": { icon: "bi-cup-hot", color: "blue" },
      "health & fitness": { icon: "bi-heart-pulse", color: "green" },
      workshop: { icon: "bi-easel", color: "purple" },
      entertainment: { icon: "bi-stars", color: "pink" },
      sports: { icon: "bi-trophy", color: "orange" },
      education: { icon: "bi-book", color: "blue" },
    };

    const category = categoryIcons[name.toLowerCase()] || {
      icon: "bi-calendar-event",
      color: "purple",
    };

    return {
      name, ...category,
    };
  });

  const attendedEvents = bookings.filter((booking) => {
    const bookingDate = booking.eventDate || booking.date || booking.event?.date;
    const status = booking.bookingStatus?.toLowerCase();
    if (!bookingDate || status !== "confirmed") {
      return false;
    }
    const eventDate = new Date(bookingDate + "T00:00:00");
    return !isNaN(eventDate.getTime()) && eventDate < today;
  });

  const stats = [
    {
      title: "Upcoming Events",
      value: loading ? "..." : upcomingEventsData.length,
      icon: "bi-calendar-event",
      color: "purple",
      change: "Ready to explore",
    },
    {
      title: "My Bookings",
      value: loading ? "..." : bookings.length,
      icon: "bi-ticket-perforated",
      color: "pink",
      change: "Your event tickets",
    },
    {
      title: "Wishlist",
      value: loading ? "..." : wishlists.length,
      icon: "bi-heart",
      color: "orange",
      change: "Saved favorites",
    },
    {
      title: "Events Attended",
      value: loading ? "..." : attendedEvents.length,
      icon: "bi-check-circle",
      color: "green",
      change: "Great memories made",
    },
  ];

  const quickActions = [
    {
      title: "Explore Events",
      description: "Discover exciting events.",
      icon: "bi-compass",
      link: "/user-dashboard/explore-events",
      color: "purple",
    },
    {
      title: "My Bookings",
      description: "Manage your reservations.",
      icon: "bi-ticket-perforated",
      link: "/user-dashboard/my-bookings",
      color: "pink",
    },
    {
      title: "My Wishlist",
      description: "View your favorite events.",
      icon: "bi-heart",
      link: "/user-dashboard/wishlist",
      color: "orange",
    },
    {
      title: "Event Calendar",
      description: "Check your event schedule.",
      icon: "bi-calendar3",
      link: "/user-dashboard/calendar",
      color: "green",
    },
  ];

  return (
    <main className="eventora-dashboard">
      <section className="dashboard-welcome">
        <div className="dashboard-welcome-content">
          <span className="dashboard-welcome-label">
            <i className="bi bi-stars"></i>
            WELCOME TO EVENTORA
          </span>
          <h1>
            Hello, {user.fullName?.split(" ")[0] || "Event Explorer"}!
            <br />
            <span>Ready for something amazing?</span>
          </h1>
          <p>
            Discover exciting experiences, find your favorite events, and create
            unforgettable memories with Eventora.
          </p>
          <div className="dashboard-welcome-actions">
            <Link
              to="/user-dashboard/explore-events"
              className="dashboard-primary-btn"
            >
              Explore Events
              <i className="bi bi-arrow-right"></i>
            </Link>
            <Link
              to="/user-dashboard/calendar"
              className="dashboard-secondary-btn"
            >
              <i className="bi bi-calendar3"></i>
              View Calendar
            </Link>
          </div>
        </div>
        <div className="dashboard-welcome-illustration">
          <div className="dashboard-illustration-circle">
            <i className="bi bi-calendar-heart-fill"></i>
          </div>
          <div className="dashboard-floating-card floating-card-one">
            <i className="bi bi-ticket-perforated-fill"></i>
            <div>
              <strong>Memorable Moments</strong>
              <span>Start your journey</span>
            </div>
          </div>
          <div className="dashboard-floating-card floating-card-two">
            <i className="bi bi-stars"></i>
            <div>
              <strong>Discover More</strong>
              <span>Something exciting awaits</span>
            </div>
          </div>
          <span className="dashboard-decoration decoration-a"></span>
          <span className="dashboard-decoration decoration-b"></span>
        </div>
      </section>

      <section className="dashboard-stats">
        {stats.map((item) => (
          <div className="dashboard-stat-card" key={item.title}>
            <div className={`dashboard-stat-icon ${item.color}`}>
              <i className={`bi ${item.icon}`}></i>
            </div>
            <div className="dashboard-stat-info">
              <span>{item.title}</span>
              <h3>{item.value}</h3>
              <small>{item.change}</small>
            </div>
            <i className="bi bi-three-dots dashboard-stat-menu"></i>
          </div>
        ))}
      </section>

      <section className="dashboard-overview-section">
        <div className="row g-4">
          <div className="col-md-6">
            <div className="dashboard-overview-card">
              <div className="eventora-category-header">
                <div>
                  <span className="eventora-section-label">
                    DISCOVER YOUR INTERESTS
                  </span>
                  <h2>Explore Event Categories</h2>
                </div>
                <Link
                  to="/user-dashboard/explore-events"
                  className="eventora-explore-all-btn"
                >
                  Explore All Events
                  <i className="bi bi-arrow-up-right"></i>
                </Link>
              </div>
              <EventsCategories />
            </div>
          </div>

          <div className="col-md-6">
            <div className="dashboard-overview-card">
              <BookingGraph />
            </div>
          </div>
        </div>
      </section>

      <section className="dashboard-quick-section">
        <div className="dashboard-section-heading">
          <div>
            <span className="dashboard-section-label">GET STARTED</span>
            <h2>Quick Actions</h2>
            <p>Everything you need, just one click away.</p>
          </div>
        </div>
        <div className="dashboard-quick-grid">
          {quickActions.map((item) => (
            <Link
              to={item.link}
              className="dashboard-quick-card"
              key={item.title}
            >
              <div className={`dashboard-quick-icon ${item.color}`}>
                <i className={`bi ${item.icon}`}></i>
              </div>
              <div>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </div>
              <i className="bi bi-arrow-up-right dashboard-quick-arrow"></i>
            </Link>
          ))}
        </div>
      </section>

      <section className="dashboard-featured-section">
        <div className="dashboard-section-heading">
          <div>
            <span className="dashboard-section-label">HANDPICKED FOR YOU</span>
            <h2>Featured Events</h2>
            <p>Explore some of the most exciting upcoming experiences.</p>
          </div>
          <Link
            to="/user-dashboard/explore-events"
            className="dashboard-view-all"
          >
            View All Events
            <i className="bi bi-arrow-right"></i>
          </Link>
        </div>
        <div className="dashboard-featured-grid">
          {loading ? (
            <p>Loading featured events...</p>
          ) : featuredEvents.length > 0 ? (
            featuredEvents.map((event) => (
              <article className="dashboard-event-card" key={event.id}>
                <div className="dashboard-event-image">
                  <img
                    src={
                      event.image ||
                      "https://placehold.co/700x450?text=Eventora"
                    }
                    alt={event.title}
                  />
                  <span className="dashboard-event-category">
                    {event.category}
                  </span>
                  <button
                    type="button"
                    className="dashboard-event-heart"
                    aria-label={`Save ${event.title}`}
                  >
                    <i className="bi bi-heart"></i>
                  </button>
                </div>
                <div className="dashboard-event-details">
                  <h3>{event.title}</h3>
                  <p>
                    <i className="bi bi-calendar3"></i>
                    {formatDate(event.date)}
                  </p>
                  <p>
                    <i className="bi bi-geo-alt"></i>
                    {event.location}
                  </p>
                  <div className="dashboard-event-bottom">
                    <div>
                      <span>Starting from</span>
                      <strong>
                        {event.currency || "₹"}
                        {Number(event.price || 0).toLocaleString("en-IN")}
                      </strong>
                    </div>
                    <Link
                      to={`/user-dashboard/explore-events/event-details/${event.id}`}
                      className="dashboard-event-btn"
                    >
                      Explore
                      <i className="bi bi-arrow-right"></i>
                    </Link>
                  </div>
                </div>
              </article>
            ))
          ) : (
            <p>No upcoming events available right now.</p>
          )}
        </div>
      </section>

      <section className="dashboard-bottom-grid">
        <div className="dashboard-upcoming-section">
          <div className="dashboard-section-heading">
            <div>
              <span className="dashboard-section-label">SAVE THE DATE</span>
              <h2>Upcoming Events</h2>
            </div>
            <Link to="/user-dashboard/calendar" className="dashboard-text-link">
              View Calendar
            </Link>
          </div>
          <div className="dashboard-upcoming-list">
            {loading ? (
              <p>Loading upcoming events...</p>
            ) : upcomingEvents.length > 0 ? (
              upcomingEvents.map((event) => (
                <div className="dashboard-upcoming-item" key={event.id}>
                  <div className="dashboard-upcoming-date">
                    <strong>{event.day}</strong>
                    <span>{event.month}</span>
                  </div>
                  <div className="dashboard-upcoming-info">
                    <h3>{event.title}</h3>
                    <p>
                      <i className="bi bi-clock"></i>
                      {event.time || "Time not available"}
                    </p>
                    <p>
                      <i className="bi bi-geo-alt"></i>
                      {event.location || "Location not available"}
                    </p>
                  </div>
                  <Link
                    to={`/user-dashboard/explore-events/event-details/${event.id}`}
                    className="dashboard-upcoming-arrow"
                    aria-label={`View ${event.title}`}
                  >
                    <i className="bi bi-arrow-up-right"></i>
                  </Link>
                </div>
              ))
            ) : (
              <p>No upcoming events available.</p>
            )}
          </div>
        </div>

        <div className="dashboard-categories-section">
          <div className="dashboard-section-heading">
            <div>
              <span className="dashboard-section-label">
                FIND YOUR INTEREST
              </span>
              <h2>Categories</h2>
            </div>
          </div>
          <div className="dashboard-category-grid">
            {categories.map((item) => (
              <Link
                to="/user-dashboard/explore-events"
                className="dashboard-category-card"
                key={item.name}
              >
                <div className={`dashboard-category-icon ${item.color}`}>
                  <i className={`bi ${item.icon}`}></i>
                </div>
                <span>{item.name}</span>
                <i className="bi bi-arrow-up-right"></i>
              </Link>
            ))}
            {categories.length === 0 && !loading && (
              <p>No categories available.</p>
            )}
          </div>
        </div>
      </section>

      <section className="dashboard-bottom-banner">
        <div className="dashboard-bottom-banner-icon">
          <i className="bi bi-calendar-heart-fill"></i>
        </div>
        <div>
          <h2>Every great memory starts somewhere.</h2>
          <p>Find your next favorite experience with Eventora.</p>
        </div>
        <Link to="/user-dashboard/explore-events">
          Find Your Next Event
          <i className="bi bi-arrow-right"></i>
        </Link>
      </section>
    </main>
  );
};

export default MainPage;
