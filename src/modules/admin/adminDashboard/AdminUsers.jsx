import { useEffect, useState } from "react";
import API from "../../../api/axiosInstance";
import "../../../assets/AdminUsers.css";
import { toast } from "react-toastify";

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedUser, setSelectedUser] = useState(null);
  const [showViewModal, setShowViewModal] = useState(false);

  // Fetch Users
  const fetchUsers = async () => {
    try {
      const response = await API.get("/eventoraUser");

      setUsers(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error("Error fetching users:", error);
      toast.error("Failed to fetch users.");
      setUsers([]);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // Search Users
  const filteredUsers = users.filter((user) => {
    const searchValue = search.toLowerCase().trim();

    return (
      user.fullName?.toLowerCase().includes(searchValue) ||
      user.email?.toLowerCase().includes(searchValue) ||
      user.phone?.toString().includes(searchValue) ||
      user.id?.toString().includes(searchValue)
    );
  });

  // Statistics
  const totalUsers = users.length;

  const registeredUsers = users.filter((user) => user.terms === true).length;

  const uniqueEmails = new Set(
    users.map((user) => user.email?.toLowerCase()).filter(Boolean),
  ).size;

  // View User
  const handleViewUser = (user) => {
    setSelectedUser(user);
    setShowViewModal(true);
  };

  // Delete User
  const handleDeleteUser = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this user?",
    );

    if (!confirmDelete) return;

    try {
      await API.delete(`/eventoraUser/${id}`);

      setUsers((prevUsers) => prevUsers.filter((user) => user.id !== id));

      if (selectedUser?.id === id) {
        setSelectedUser(null);
        setShowViewModal(false);
      }

      toast.success("User deleted successfully!");
    } catch (error) {
      console.error("Error deleting user:", error);
      toast.error("Failed to delete user.");
    }
  };

  // Get Initials
  const getInitials = (name) => {
    return (
      name
        ?.trim()
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((word) => word[0])
        .join("")
        .toUpperCase() || "U"
    );
  };

  return (
    <div className="admin-users-page">
      <main className="admin-users-main">
        {/* Page Header */}
        <div className="admin-users-header">
          <div>
            <span className="admin-users-eyebrow">USER MANAGEMENT</span>

            <h2>Manage Users</h2>

            <p>
              Manage and monitor all registered Eventora users from one place.
            </p>
          </div>

          <div className="admin-users-header-icon">
            <i className="bi bi-people-fill"></i>
          </div>
        </div>

        {/* Statistics */}
        <div className="admin-users-stats">
          <div className="admin-users-stat-card">
            <div className="admin-users-stat-icon purple">
              <i className="bi bi-people-fill"></i>
            </div>

            <div>
              <span>Total Users</span>
              <h3>{totalUsers}</h3>
              <small>All registered accounts</small>
            </div>
          </div>

          <div className="admin-users-stat-card">
            <div className="admin-users-stat-icon green">
              <i className="bi bi-person-check-fill"></i>
            </div>

            <div>
              <span>Accepted Terms</span>
              <h3>{registeredUsers}</h3>
              <small>Users who accepted terms</small>
            </div>
          </div>

          <div className="admin-users-stat-card">
            <div className="admin-users-stat-icon orange">
              <i className="bi bi-envelope-check-fill"></i>
            </div>

            <div>
              <span>Unique Emails</span>
              <h3>{uniqueEmails}</h3>
              <small>Distinct email addresses</small>
            </div>
          </div>
        </div>

        {/* Users Section */}
        <div className="admin-users-container">
          <div className="admin-users-toolbar">
            <div>
              <h4>All Users</h4>
              <p>View, search and manage your registered users.</p>
            </div>

            <div className="admin-users-search">
              <i className="bi bi-search"></i>

              <input
                type="text"
                placeholder="Search name, email, phone..."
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
          </div>

          {/* Table */}
          <div className="admin-users-table-wrapper">
            <table className="admin-users-table">
              <thead>
                <tr>
                  <th>USER</th>
                  <th>EMAIL ADDRESS</th>
                  <th>PHONE NUMBER</th>
                  <th>USER ID</th>
                  <th>STATUS</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>

              <tbody>
                {filteredUsers.length > 0 ? (
                  filteredUsers.map((user) => (
                    <tr key={user.id}>
                      {/* User */}
                      <td>
                        <div className="admin-users-profile">
                          <div className="admin-users-avatar">
                            {getInitials(user.fullName)}
                          </div>

                          <div>
                            <h6>{user.fullName || "Unknown User"}</h6>
                            <span>Eventora Member</span>
                          </div>
                        </div>
                      </td>

                      {/* Email */}
                      <td>
                        <div className="admin-users-email">
                          <i className="bi bi-envelope"></i>
                          {user.email || "N/A"}
                        </div>
                      </td>

                      {/* Phone */}
                      <td>
                        <div className="admin-users-phone">
                          <i className="bi bi-telephone"></i>
                          {user.phone || "N/A"}
                        </div>
                      </td>

                      {/* ID */}
                      <td>
                        <span className="admin-users-id">#{user.id}</span>
                      </td>

                      {/* Status */}
                      <td>
                        <span className="admin-users-status">
                          <span></span>
                          Registered
                        </span>
                      </td>

                      {/* Actions */}
                      <td>
                        <div className="admin-users-actions">
                          <button
                            className="admin-users-view-btn"
                            onClick={() => handleViewUser(user)}
                            title="View User"
                          >
                            <i className="bi bi-eye"></i>
                          </button>

                          <button
                            className="admin-users-delete-btn"
                            onClick={() => handleDeleteUser(user.id)}
                            title="Delete User"
                          >
                            <i className="bi bi-trash3"></i>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6">
                      <div className="admin-users-empty">
                        <div>
                          <i className="bi bi-people"></i>
                        </div>

                        <h5>No Users Found</h5>

                        <p>
                          {search
                            ? "Try searching with a different name, email or phone number."
                            : "There are no registered users yet."}
                        </p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Table Footer */}
          <div className="admin-users-table-footer">
            <span>
              Showing <strong>{filteredUsers.length}</strong> of{" "}
              <strong>{totalUsers}</strong> users
            </span>

            <span>
              <i className="bi bi-shield-check"></i>
              User information is protected
            </span>
          </div>
        </div>

        {/* View User Modal */}
        {showViewModal && selectedUser && (
          <div
            className="admin-users-modal-overlay"
            onClick={() => setShowViewModal(false)}
          >
            <div
              className="admin-users-modal"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="admin-users-modal-header">
                <div>
                  <h4>User Details</h4>
                  <p>Complete registered user information</p>
                </div>

                <button
                  onClick={() => setShowViewModal(false)}
                  className="admin-users-modal-close"
                >
                  <i className="bi bi-x-lg"></i>
                </button>
              </div>

              <div className="admin-users-modal-profile">
                <div className="admin-users-modal-avatar">
                  {getInitials(selectedUser.fullName)}
                </div>

                <h4>{selectedUser.fullName}</h4>

                <p>{selectedUser.email}</p>

                <span>
                  <i className="bi bi-patch-check-fill"></i>
                  Registered Member
                </span>
              </div>

              <div className="admin-users-details">
                <div className="admin-users-detail-item">
                  <div className="detail-icon purple">
                    <i className="bi bi-person"></i>
                  </div>

                  <div>
                    <span>Full Name</span>
                    <h6>{selectedUser.fullName || "N/A"}</h6>
                  </div>
                </div>

                <div className="admin-users-detail-item">
                  <div className="detail-icon pink">
                    <i className="bi bi-envelope"></i>
                  </div>

                  <div>
                    <span>Email Address</span>
                    <h6>{selectedUser.email || "N/A"}</h6>
                  </div>
                </div>

                <div className="admin-users-detail-item">
                  <div className="detail-icon blue">
                    <i className="bi bi-telephone"></i>
                  </div>

                  <div>
                    <span>Phone Number</span>
                    <h6>{selectedUser.phone || "N/A"}</h6>
                  </div>
                </div>

                <div className="admin-users-detail-item">
                  <div className="detail-icon orange">
                    <i className="bi bi-hash"></i>
                  </div>

                  <div>
                    <span>User ID</span>
                    <h6>#{selectedUser.id}</h6>
                  </div>
                </div>

                <div className="admin-users-detail-item">
                  <div className="detail-icon green">
                    <i className="bi bi-check-circle"></i>
                  </div>

                  <div>
                    <span>Terms & Conditions</span>
                    <h6>{selectedUser.terms ? "Accepted" : "Not Accepted"}</h6>
                  </div>
                </div>

                <div className="admin-users-detail-item">
                  <div className="detail-icon purple">
                    <i className="bi bi-person-badge"></i>
                  </div>

                  <div>
                    <span>Account Type</span>
                    <h6>Standard User</h6>
                  </div>
                </div>
              </div>

              <div className="admin-users-modal-footer">
                <button
                  className="admin-users-modal-delete"
                  onClick={() => handleDeleteUser(selectedUser.id)}
                >
                  <i className="bi bi-trash3"></i>
                  Delete User
                </button>

                <button
                  className="admin-users-modal-done"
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

export default AdminUsers;
