import { useEffect, useState } from "react";
import API from "../../../api/axiosInstance";
import { toast } from "react-toastify";
import "../../../assets/AdminSettings.css";

const AdminSettings = () => {
  const [activeTab, setActiveTab] = useState("general");

  const [admin, setAdmin] = useState(null);
  const [loginData, setLoginData] = useState(null);

  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [generalData, setGeneralData] = useState({
    fullName: "",
    email: "",
    phone: "",
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  // Fetch Admin Details
  const fetchAdminDetails = async () => {
    try {
      const loginResponse = await API.get("/eventoraAdminLogin");

      const activeAdmin = loginResponse.data.find(
        (item) => item.isLoggedIn === true,
      );

      if (!activeAdmin) {
        toast.error("No logged-in admin found.");
        return;
      }

      setLoginData(activeAdmin);

      const adminResponse = await API.get("/eventoraAdmin");

      const adminDetails = adminResponse.data.find(
        (item) =>
          item.email?.trim().toLowerCase() ===
          activeAdmin.email?.trim().toLowerCase(),
      );

      if (!adminDetails) {
        toast.error("Admin details not found.");
        return;
      }

      setAdmin(adminDetails);

      setGeneralData({
        fullName: adminDetails.fullName || "",
        email: adminDetails.email || "",
        phone: adminDetails.phone || "",
      });
    } catch (error) {
      console.error("Unable to fetch admin:", error);
      toast.error("Unable to load settings.");
    }
  };

  useEffect(() => {
    fetchAdminDetails();
  }, []);

  // Handle General Settings
  const handleGeneralChange = (e) => {
    const { name, value } = e.target;

    setGeneralData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Save General Settings
  const handleSaveGeneral = async (e) => {
    e.preventDefault();

    if (
      !generalData.fullName.trim() ||
      !generalData.email.trim() ||
      !generalData.phone.trim()
    ) {
      toast.error("Please fill in all fields.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(generalData.email.trim())) {
      toast.error("Please enter a valid email address.");
      return;
    }

    if (!/^\d{10}$/.test(generalData.phone.trim())) {
      toast.error("Please enter a valid 10-digit phone number.");
      return;
    }

    try {
      const updatedData = {
        fullName: generalData.fullName.trim(),
        email: generalData.email.trim(),
        phone: generalData.phone.trim(),
      };

      // Update registered admin
      await API.patch(`/eventoraAdmin/${admin.id}`, updatedData);

      // Update logged-in admin
      await API.patch(`/eventoraAdminLogin/${loginData.id}`, updatedData);

      setAdmin((prev) => ({
        ...prev,
        ...updatedData,
      }));

      setLoginData((prev) => ({
        ...prev,
        ...updatedData,
      }));

      toast.success("General settings updated successfully!");
    } catch (error) {
      console.error("Unable to update settings:", error);
      toast.error("Failed to update general settings.");
    }
  };

  // Handle Password Inputs
  const handlePasswordChange = (e) => {
    const { name, value } = e.target;

    setPasswordData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Change Admin Password
  const handleChangePassword = async (e) => {
    e.preventDefault();

    const { currentPassword, newPassword, confirmPassword } = passwordData;

    if (!currentPassword || !newPassword || !confirmPassword) {
      toast.error("Please fill in all password fields.");
      return;
    }

    if (currentPassword !== admin.password) {
      toast.error("Current password is incorrect.");
      return;
    }

    if (newPassword.length < 6) {
      toast.error("New password must contain at least 6 characters.");
      return;
    }

    if (newPassword === currentPassword) {
      toast.error("New password must be different from current password.");
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error("New passwords do not match.");
      return;
    }

    try {
      await API.patch(`/eventoraAdmin/${admin.id}`, {
        password: newPassword,
        confirmPassword: newPassword,
      });

      setAdmin((prev) => ({
        ...prev,
        password: newPassword,
        confirmPassword: newPassword,
      }));

      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });

      toast.success("Password changed successfully!");
    } catch (error) {
      console.error("Password update failed:", error);
      toast.error("Unable to change password.");
    }
  };

  // Reset Password Form
  const handleResetPassword = () => {
    setPasswordData({
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    });
  };

  // Reset General Form
  const handleResetGeneral = () => {
    setGeneralData({
      fullName: admin.fullName || "",
      email: admin.email || "",
      phone: admin.phone || "",
    });
  };

  if (!admin) {
    return (
      <main className="admin-settings-page">
        <div className="admin-settings-loading">
          <i className="bi bi-gear"></i>
          <p>Loading settings...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="admin-settings-page">
      {/* Page Header */}
      <div className="admin-settings-header">
        <div>
          <span className="admin-settings-eyebrow">ACCOUNT PREFERENCES</span>

          <h2>Settings</h2>

          <p>Manage your administrator account and security preferences.</p>
        </div>
      </div>

      {/* Settings Layout */}
      <div className="admin-settings-layout">
        {/* Sidebar */}
        <div className="admin-settings-sidebar">
          {/* Admin Information */}
          <div className="admin-settings-user">
            <div className="admin-settings-avatar">
              {admin.fullName?.charAt(0).toUpperCase() || "A"}
            </div>

            <div>
              <h4>{admin.fullName}</h4>
              <p>Administrator</p>
            </div>
          </div>

          {/* Settings Menu */}
          <div className="admin-settings-menu">
            <button
              type="button"
              className={`admin-settings-menu-item ${
                activeTab === "general" ? "active" : ""
              }`}
              onClick={() => setActiveTab("general")}
            >
              <i className="bi bi-person-gear"></i>
              <span>General</span>
              <i className="bi bi-chevron-right menu-arrow"></i>
            </button>

            <button
              type="button"
              className={`admin-settings-menu-item ${
                activeTab === "security" ? "active" : ""
              }`}
              onClick={() => setActiveTab("security")}
            >
              <i className="bi bi-shield-lock"></i>
              <span>Security</span>
              <i className="bi bi-chevron-right menu-arrow"></i>
            </button>

            <button
              type="button"
              className={`admin-settings-menu-item ${
                activeTab === "account" ? "active" : ""
              }`}
              onClick={() => setActiveTab("account")}
            >
              <i className="bi bi-person-circle"></i>
              <span>Account</span>
              <i className="bi bi-chevron-right menu-arrow"></i>
            </button>
          </div>

          {/* Help Card */}
          <div className="admin-settings-help">
            <div className="admin-settings-help-icon">
              <i className="bi bi-question-circle"></i>
            </div>

            <h4>Need Help?</h4>

            <p>
              Manage your account settings and keep your information up to date.
            </p>
          </div>
        </div>

        {/* Settings Content */}
        <div className="admin-settings-content">
          {/* GENERAL SETTINGS */}
          {activeTab === "general" && (
            <div className="admin-settings-card">
              <div className="admin-settings-card-header">
                <div>
                  <h3>General Settings</h3>
                  <p>Update your personal and contact information.</p>
                </div>

                <div className="admin-settings-heading-icon">
                  <i className="bi bi-person-gear"></i>
                </div>
              </div>

              <form onSubmit={handleSaveGeneral}>
                <div className="admin-settings-form-grid">
                  {/* Full Name */}
                  <div className="admin-settings-field">
                    <label htmlFor="fullName">Full Name</label>

                    <div className="admin-settings-input">
                      <i className="bi bi-person"></i>

                      <input
                        type="text"
                        id="fullName"
                        name="fullName"
                        value={generalData.fullName}
                        onChange={handleGeneralChange}
                        placeholder="Enter full name"
                      />
                    </div>
                  </div>

                  {/* Email */}
                  <div className="admin-settings-field">
                    <label htmlFor="email">Email Address</label>

                    <div className="admin-settings-input">
                      <i className="bi bi-envelope"></i>

                      <input
                        type="email"
                        id="email"
                        name="email"
                        value={generalData.email}
                        onChange={handleGeneralChange}
                        placeholder="Enter email address"
                      />
                    </div>
                  </div>

                  {/* Phone */}
                  <div className="admin-settings-field">
                    <label htmlFor="phone">Phone Number</label>

                    <div className="admin-settings-input">
                      <i className="bi bi-telephone"></i>

                      <input
                        type="tel"
                        id="phone"
                        name="phone"
                        value={generalData.phone}
                        onChange={handleGeneralChange}
                        placeholder="Enter phone number"
                      />
                    </div>
                  </div>

                  {/* Role */}
                  <div className="admin-settings-field">
                    <label>Account Role</label>

                    <div className="admin-settings-input">
                      <i className="bi bi-shield-check"></i>

                      <input type="text" value="Administrator" disabled />
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="admin-settings-form-actions">
                  <button
                    type="button"
                    className="admin-settings-reset-btn"
                    onClick={handleResetGeneral}
                  >
                    Reset
                  </button>

                  <button type="submit" className="admin-settings-save-btn">
                    <i className="bi bi-check2-circle"></i>
                    Save Changes
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* SECURITY SETTINGS */}
          {activeTab === "security" && (
            <div className="admin-settings-card">
              <div className="admin-settings-card-header">
                <div>
                  <h3>Security Settings</h3>
                  <p>Update your password to keep your account secure.</p>
                </div>

                <div className="admin-settings-heading-icon">
                  <i className="bi bi-shield-lock"></i>
                </div>
              </div>

              {/* Security Notice */}
              <div className="admin-security-notice">
                <i className="bi bi-info-circle"></i>

                <p>
                  Choose a strong password that you do not use on other
                  websites.
                </p>
              </div>

              <form onSubmit={handleChangePassword}>
                {/* Current Password */}
                <div className="admin-settings-field admin-password-field">
                  <label htmlFor="currentPassword">Current Password</label>

                  <div className="admin-settings-input">
                    <i className="bi bi-lock"></i>

                    <input
                      type={showCurrentPassword ? "text" : "password"}
                      id="currentPassword"
                      name="currentPassword"
                      value={passwordData.currentPassword}
                      onChange={handlePasswordChange}
                      placeholder="Enter current password"
                    />

                    <button
                      type="button"
                      className="admin-password-toggle"
                      onClick={() =>
                        setShowCurrentPassword(!showCurrentPassword)
                      }
                    >
                      <i
                        className={`bi ${
                          showCurrentPassword ? "bi-eye-slash" : "bi-eye"
                        }`}
                      ></i>
                    </button>
                  </div>
                </div>

                {/* New Password */}
                <div className="admin-settings-field admin-password-field">
                  <label htmlFor="newPassword">New Password</label>

                  <div className="admin-settings-input">
                    <i className="bi bi-key"></i>

                    <input
                      type={showNewPassword ? "text" : "password"}
                      id="newPassword"
                      name="newPassword"
                      value={passwordData.newPassword}
                      onChange={handlePasswordChange}
                      placeholder="Enter new password"
                    />

                    <button
                      type="button"
                      className="admin-password-toggle"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                    >
                      <i
                        className={`bi ${
                          showNewPassword ? "bi-eye-slash" : "bi-eye"
                        }`}
                      ></i>
                    </button>
                  </div>

                  <small>Minimum 6 characters required.</small>
                </div>

                {/* Confirm Password */}
                <div className="admin-settings-field admin-password-field">
                  <label htmlFor="confirmPassword">Confirm New Password</label>

                  <div className="admin-settings-input">
                    <i className="bi bi-lock-fill"></i>

                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      id="confirmPassword"
                      name="confirmPassword"
                      value={passwordData.confirmPassword}
                      onChange={handlePasswordChange}
                      placeholder="Confirm new password"
                    />

                    <button
                      type="button"
                      className="admin-password-toggle"
                      onClick={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }
                    >
                      <i
                        className={`bi ${
                          showConfirmPassword ? "bi-eye-slash" : "bi-eye"
                        }`}
                      ></i>
                    </button>
                  </div>
                </div>

                {/* Actions */}
                <div className="admin-settings-form-actions">
                  <button
                    type="button"
                    className="admin-settings-reset-btn"
                    onClick={handleResetPassword}
                  >
                    Clear
                  </button>

                  <button type="submit" className="admin-settings-save-btn">
                    <i className="bi bi-shield-check"></i>
                    Update Password
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* ACCOUNT SETTINGS */}
          {activeTab === "account" && (
            <div className="admin-settings-card">
              <div className="admin-settings-card-header">
                <div>
                  <h3>Account Information</h3>
                  <p>View your administrator account details.</p>
                </div>

                <div className="admin-settings-heading-icon">
                  <i className="bi bi-person-circle"></i>
                </div>
              </div>

              {/* Account Details */}
              <div className="admin-account-details">
                <div className="admin-account-detail-row">
                  <div>
                    <i className="bi bi-fingerprint"></i>
                    <span>Admin ID</span>
                  </div>

                  <strong>#{admin.id}</strong>
                </div>

                <div className="admin-account-detail-row">
                  <div>
                    <i className="bi bi-person"></i>
                    <span>Full Name</span>
                  </div>

                  <strong>{admin.fullName}</strong>
                </div>

                <div className="admin-account-detail-row">
                  <div>
                    <i className="bi bi-envelope"></i>
                    <span>Email Address</span>
                  </div>

                  <strong>{admin.email}</strong>
                </div>

                <div className="admin-account-detail-row">
                  <div>
                    <i className="bi bi-telephone"></i>
                    <span>Phone Number</span>
                  </div>

                  <strong>{admin.phone || "Not provided"}</strong>
                </div>

                <div className="admin-account-detail-row">
                  <div>
                    <i className="bi bi-shield-check"></i>
                    <span>Account Role</span>
                  </div>

                  <strong className="admin-account-role">Administrator</strong>
                </div>

                <div className="admin-account-detail-row">
                  <div>
                    <i className="bi bi-circle-fill"></i>
                    <span>Account Status</span>
                  </div>

                  <strong className="admin-account-active">
                    {loginData?.isLoggedIn ? "Active" : "Inactive"}
                  </strong>
                </div>
              </div>

              {/* Security Information */}
              <div className="admin-account-security-info">
                <i className="bi bi-shield-lock"></i>

                <div>
                  <h4>Your account is active</h4>

                  <p>
                    Your administrator account is currently active and can
                    access the Eventora admin dashboard.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
};

export default AdminSettings;
