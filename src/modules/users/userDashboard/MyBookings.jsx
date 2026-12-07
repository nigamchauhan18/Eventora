import { useEffect, useState } from "react";
import BookingCard from "./BookingCard";
import "../../../assets/MyBookings.css";
import API from "../../../api/axiosInstance";
import { toast } from "react-toastify";

const MyBookings = () => {
  const [bookings, setBookings] = useState([]);

  const fetchBookingsDetails = async () => {
    try {
      const savedBookings = await API.get("/eventoraBookings");
      setBookings(savedBookings.data);
    } catch (error) {
      console.error("Bookings API Error:", error);
      toast.error("Unable to load bookings.");
    }
  };
  useEffect(() => {
    fetchBookingsDetails();
  }, []);

  const totalBookings = bookings.length;

  const confirmedBookings = bookings.filter((booking) =>
    booking.bookingStatus === "Confirmed",
  ).length;

  let totalTickets = 0;
  for (const booking of bookings) {
    totalTickets += Number(booking.tickets || 0);
  }

  let totalSpent = 0;
  for (const booking of bookings) {
    totalSpent += Number(booking.totalPrice || 0);
  }

  const formatPrice = (price) => Number(price).toLocaleString("en-IN");

  const handleCancelBooking = async (bookingId) => {
    try {
      const selectedBooking = bookings.find((booking) =>
        booking.bookingId === bookingId
      );

      if (!selectedBooking) {
        toast.error("Booking not found.");
        return;
      }

      if (selectedBooking.bookingStatus === "Cancelled") {
        toast.info("This booking is already cancelled.");
        return;
      }

      await API.patch(`/eventoraBookings/${selectedBooking.id}`, {
        bookingStatus: "Cancelled",
        paymentStatus: "Refunded",
      });
      setBookings((prevBookings) => prevBookings.map((booking) =>
        booking.bookingId === bookingId ? { ...booking, bookingStatus: "Cancelled" } : booking)
      );
      toast.success("Booking cancelled successfully!");
    } catch (error) {
      console.error("Cancel Booking Error:", error);
      toast.error("Unable to cancel booking.");
    }
  };

  return (
    <main className="my-bookings-page">
      {/* My Bookings Hero */}
      <section className="bookings-hero">
        <div className="bookings-hero-content">
          <span className="bookings-eyebrow">
            <i className="bi bi-ticket-perforated-fill"></i>
            YOUR EVENTORA EXPERIENCE
          </span>

          <h1>
            Every Booking, <span>Every Memory.</span>
          </h1>

          <p>
            Your event experiences, reservations, and tickets together in one
            place. Keep track of every moment you've planned with Eventora.
          </p>

          {/* Hero Statistics */}
          <div className="bookings-hero-stats">
            <div className="bookings-stat-icon">
              <i className="bi bi-calendar2-check-fill"></i>
            </div>

            <div>
              <strong>{totalBookings}</strong>

              <span>
                {totalBookings === 1 ? "Total Booking" : "Total Bookings"}
              </span>
            </div>
          </div>
        </div>

        {/* Hero Decoration */}
        <div className="bookings-hero-decoration">
          <div className="bookings-ticket-circle">
            <i className="bi bi-ticket-perforated-fill"></i>
          </div>

          <div className="bookings-floating-card">
            <i className="bi bi-stars"></i>

            <div>
              <strong>Memories Await</strong>
              <span>Your next experience starts here</span>
            </div>
          </div>

          <div className="bookings-decoration-dot dot-one"></div>
          <div className="bookings-decoration-dot dot-two"></div>
          <div className="bookings-decoration-dot dot-three"></div>
        </div>
      </section>

      {/* Booking Statistics */}
      <section className="booking-stats-grid">
        <div className="booking-stat-card">
          <div className="booking-stat-icon purple-icon">
            <i className="bi bi-calendar2-check"></i>
          </div>

          <div>
            <span>Total Bookings</span>
            <h3>{totalBookings}</h3>
          </div>
        </div>

        <div className="booking-stat-card">
          <div className="booking-stat-icon green-icon">
            <i className="bi bi-patch-check"></i>
          </div>

          <div>
            <span>Confirmed</span>
            <h3>{confirmedBookings}</h3>
          </div>
        </div>

        <div className="booking-stat-card">
          <div className="booking-stat-icon orange-icon">
            <i className="bi bi-ticket-perforated"></i>
          </div>

          <div>
            <span>Total Tickets</span>
            <h3>{totalTickets}</h3>
          </div>
        </div>

        <div className="booking-stat-card">
          <div className="booking-stat-icon pink-icon">
            <i className="bi bi-wallet2"></i>
          </div>

          <div>
            <span>Total Spent</span>
            <h3>₹{formatPrice(totalSpent)}</h3>
          </div>
        </div>
      </section>

      {/* Booking History */}
      <section className="booking-history-section">
        <div className="booking-section-heading">
          <div>
            <span className="booking-section-label">YOUR RESERVATIONS</span>

            <h2>Booking History</h2>

            <p>Keep track of all your booked events.</p>
          </div>

          <div className="booking-count">
            <i className="bi bi-ticket-detailed"></i>
            {totalBookings} Bookings
          </div>
        </div>

        {bookings.length > 0 ? (
          <div className="my-bookings-list">
            {bookings.map((booking) => (
              <BookingCard key={booking.bookingId} bookingDetails={booking} onCancel={handleCancelBooking}/>
            ))}
          </div>
        ) : (
          <div className="no-bookings">
            <div className="empty-booking-icon">
              <i className="bi bi-ticket-perforated"></i>
            </div>

            <span className="empty-booking-label">NOTHING HERE YET</span>

            <h3>No Bookings Yet!</h3>

            <p>
              Your next unforgettable experience is waiting. Explore exciting
              events and reserve your tickets.
            </p>

            <a
              href="/user-dashboard/explore-events"
              className="explore-bookings-btn"
            >
              Explore Events
              <i className="bi bi-arrow-right"></i>
            </a>
          </div>
        )}
      </section>
    </main>
  );
};

export default MyBookings;
