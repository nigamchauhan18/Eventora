import { useEffect, useState } from "react";
import API from "../../../api/axiosInstance";
import { toast } from "react-toastify";
import "../../../assets/AdminProfile.css";

const AdminProfile = () => {
  const [admin, setAdmin] = useState(null);
  const [loginData, setLoginData] = useState(null);

  const [isEditing, setIsEditing] = useState(false);

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
  });

  const fetchAdminDetails = async () => {
    try {
      const loginResponse = await API.get("/eventoraAdminLogin");

      const activeAdmin = loginResponse.data.find((item) =>
        item.isLoggedIn === true,
      );

      if (!activeAdmin) {
        toast.error("No logged-in admin found.");
        return;
      }

      setLoginData(activeAdmin);

      const adminResponse = await API.get("/eventoraAdmin");

      const adminDetails = adminResponse.data.find((item) =>
        item.email?.trim().toLowerCase() === activeAdmin.email?.trim().toLowerCase(),
      );

      if (!adminDetails) {
        toast.error("Admin details not found.");
        return;
      }

      setAdmin(adminDetails);

      setFormData({
        fullName: adminDetails.fullName || "",
        email: adminDetails.email || "",
        phone: adminDetails.phone || "",
      });
    } catch (error) {
      console.error("Unable to fetch admin details:", error);
      toast.error("Unable to load admin profile.");
    }
  };
  useEffect(() => {
    fetchAdminDetails();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();

    if (!formData.fullName.trim() || !formData.email.trim() || !formData.phone.trim()) {
      toast.error("Please fill in all fields.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      toast.error("Please enter a valid email address.");
      return;
    }
    if (!/^\d{10}$/.test(formData.phone.trim())) {
      toast.error("Please enter a valid 10-digit phone number.");
      return;
    }

    try {
      const updatedData = {
        fullName: formData.fullName.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
      };

      await API.patch(`/eventoraAdmin/${admin.id}`, updatedData);

      await API.patch(`/eventoraAdminLogin/${loginData.id}`, {
        fullName: updatedData.fullName,
        email: updatedData.email,
        phone: updatedData.phone,
      });

      setAdmin((prev) => ({
        ...prev,
        ...updatedData,
      }));

      setLoginData((prev) => ({
        ...prev,
        ...updatedData,
      }));

      setIsEditing(false);

      toast.success("Admin profile updated successfully!");
    } catch (error) {
      console.error("Unable to update profile:", error);
      toast.error("Failed to update admin profile.");
    }
  };

  const handleCancel = () => {
    setFormData({
      fullName: admin.fullName || "",
      email: admin.email || "",
      phone: admin.phone || "",
    });

    setIsEditing(false);
  };

  if (!admin) {
    return (
      <main className="admin-profile-page">
        <div className="admin-profile-loading">
          <i className="bi bi-person-circle"></i>
          <p>Loading admin profile...</p>
        </div>
      </main>
    );
  }

  const firstLetter = admin.fullName?.charAt(0).toUpperCase() || "A";

  return (
    <main className="admin-profile-page">
      <div className="admin-profile-header">
        <div>
          <span className="admin-profile-eyebrow">ACCOUNT MANAGEMENT</span>

          <h2>My Profile</h2>

          <p>Manage your personal information and administrator account.</p>
        </div>

        {!isEditing && (
          <button
            className="admin-edit-profile-btn"
            onClick={() => setIsEditing(true)}
          >
            <i className="bi bi-pencil-square"></i>
            Edit Profile
          </button>
        )}
      </div>

      <div className="admin-profile-layout">
        <div className="admin-profile-sidebar">
          <div className="admin-profile-card">
            <div className="admin-profile-cover">
              <div className="admin-profile-cover-pattern"></div>
            </div>

            <div className="admin-profile-avatar-wrapper">
              <div className="admin-profile-avatar">{firstLetter}</div>

              <span className="admin-profile-online"></span>
            </div>

            <div className="admin-profile-info">
              <h3>{admin.fullName}</h3>

              <p>{admin.email}</p>

              <span className="admin-role-badge">
                <i className="bi bi-shield-check"></i>
                Administrator
              </span>
            </div>

            <div className="admin-profile-divider"></div>

            <div className="admin-profile-summary">
              <div className="admin-summary-item">
                <div className="admin-summary-icon purple">
                  <i className="bi bi-person-check"></i>
                </div>

                <div>
                  <h5>Account Status</h5>
                  <span className="admin-status-active">
                    <span></span>
                    Active
                  </span>
                </div>
              </div>

              <div className="admin-summary-item">
                <div className="admin-summary-icon green">
                  <i className="bi bi-shield-lock"></i>
                </div>

                <div>
                  <h5>Account Type</h5>
                  <p>Admin Account</p>
                </div>
              </div>
            </div>
          </div>

          <div className="admin-profile-security-card">
            <div className="admin-security-icon">
              <i className="bi bi-shield-check"></i>
            </div>

            <div>
              <h4>Account Security</h4>
              <p>
                Keep your account information updated to maintain your
                administrator profile.
              </p>
            </div>
          </div>
        </div>

        <div className="admin-profile-content">
          <form onSubmit={handleSaveProfile}>
            <div className="admin-profile-details-card">
              <div className="admin-details-heading">
                <div className="admin-details-title">
                  <div className="admin-details-icon">
                    <i className="bi bi-person-vcard"></i>
                  </div>

                  <div>
                    <h3>Personal Information</h3>
                    <p>Your personal details and contact information.</p>
                  </div>
                </div>

                {isEditing && (
                  <span className="admin-editing-badge">Editing</span>
                )}
              </div>

              <div className="admin-profile-form-grid">
                <div className="admin-profile-field">
                  <label htmlFor="fullName">Full Name</label>

                  <div className="admin-input-wrapper">
                    <i className="bi bi-person"></i>

                    <input
                      type="text"
                      id="fullName"
                      name="fullName"
                      placeholder="Enter your full name"
                      value={formData.fullName}
                      onChange={handleChange}
                      disabled={!isEditing}
                    />
                  </div>
                </div>

                <div className="admin-profile-field">
                  <label htmlFor="email">Email Address</label>

                  <div className="admin-input-wrapper">
                    <i className="bi bi-envelope"></i>

                    <input
                      type="email"
                      id="email"
                      name="email"
                      placeholder="Enter your email"
                      value={formData.email}
                      onChange={handleChange}
                      disabled={!isEditing}
                    />
                  </div>
                </div>

                <div className="admin-profile-field">
                  <label htmlFor="phone">Phone Number</label>

                  <div className="admin-input-wrapper">
                    <i className="bi bi-telephone"></i>

                    <input
                      type="tel"
                      id="phone"
                      name="phone"
                      placeholder="Enter your phone number"
                      value={formData.phone}
                      onChange={handleChange}
                      disabled={!isEditing}
                    />
                  </div>
                </div>

                <div className="admin-profile-field">
                  <label>Account Role</label>

                  <div className="admin-input-wrapper">
                    <i className="bi bi-shield-check"></i>

                    <input type="text" value="Administrator" disabled />
                  </div>
                </div>
              </div>

              {isEditing && (
                <div className="admin-profile-actions">
                  <button
                    type="button"
                    className="admin-cancel-btn"
                    onClick={handleCancel}
                  >
                    Cancel
                  </button>

                  <button type="submit" className="admin-save-btn">
                    <i className="bi bi-check2-circle"></i>
                    Save Changes
                  </button>
                </div>
              )}
            </div>
          </form>

          <div className="admin-profile-details-card admin-account-card">
            <div className="admin-details-heading">
              <div className="admin-details-title">
                <div className="admin-details-icon">
                  <i className="bi bi-info-circle"></i>
                </div>

                <div>
                  <h3>Account Information</h3>
                  <p>Information about your administrator account.</p>
                </div>
              </div>
            </div>

            <div className="admin-account-info-list">
              <div className="admin-account-info-item">
                <div>
                  <i className="bi bi-fingerprint"></i>
                  <span>Admin ID</span>
                </div>

                <strong>#{admin.id}</strong>
              </div>

              <div className="admin-account-info-item">
                <div>
                  <i className="bi bi-person-badge"></i>
                  <span>Account Type</span>
                </div>

                <strong>Administrator</strong>
              </div>

              <div className="admin-account-info-item">
                <div>
                  <i className="bi bi-check-circle"></i>
                  <span>Login Status</span>
                </div>

                <strong className="admin-login-status">Logged In</strong>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
};

export default AdminProfile;
