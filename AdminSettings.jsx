import React, { useState } from "react";
import { Helmet } from "react-helmet-async";
import {
  FaUser,
  FaKey,
  FaBuilding,
  FaFileInvoice,
  FaSave,
} from "react-icons/fa";
import { useAuth } from "../../context/AuthContext.jsx";
import AdminSidebar from "../../components/Admin/Sidebar.jsx";
import API from "../../services/api.js";
import toast from "react-hot-toast";

const AdminSettings = () => {
  const { user, updateProfile } = useAuth();
  const [loading, setLoading] = useState(false);
  const [profileData, setProfileData] = useState({
    firstName: user?.firstName || "",
    lastName: user?.lastName || "",
    phone: user?.phone || "",
  });
  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const handleProfileChange = (e) =>
    setProfileData({ ...profileData, [e.target.name]: e.target.value });
  const handlePasswordChange = (e) =>
    setPasswordData({ ...passwordData, [e.target.name]: e.target.value });

  const updateProfileInfo = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await API.put("/auth/me", profileData);
      if (data.success) {
        toast.success("Profile updated successfully");
        localStorage.setItem("user", JSON.stringify(data.user));
      }
    } catch (error) {
      toast.error("Failed to update profile");
    } finally {
      setLoading(false);
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error("New passwords do not match");
      return;
    }
    if (passwordData.newPassword.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }
    setLoading(true);
    try {
      const { data } = await API.post("/auth/change-password", {
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword,
      });
      if (data.success) {
        toast.success("Password changed successfully");
        setPasswordData({
          currentPassword: "",
          newPassword: "",
          confirmPassword: "",
        });
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to change password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>Settings - Admin | Radhana Art</title>
      </Helmet>
      <div className="flex min-h-screen bg-gray-100">
        <AdminSidebar />
        <div className="flex-1 lg:ml-64">
          <header className="bg-white shadow-sm px-6 py-4">
            <div>
              <h1 className="font-main text-xl text-gray-800">Settings</h1>
              <p className="font-sub text-xs text-gray-400">
                Manage your account and system settings
              </p>
            </div>
          </header>
          <main className="p-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-2xl shadow-sm p-6">
                <h3 className="font-main text-lg text-primary mb-5 flex items-center gap-2">
                  <FaUser /> Profile Information
                </h3>
                <form onSubmit={updateProfileInfo} className="space-y-4">
                  <div>
                    <label className="admin-label">First Name</label>
                    <input
                      type="text"
                      name="firstName"
                      value={profileData.firstName}
                      onChange={handleProfileChange}
                      className="admin-input"
                    />
                  </div>
                  <div>
                    <label className="admin-label">Last Name</label>
                    <input
                      type="text"
                      name="lastName"
                      value={profileData.lastName}
                      onChange={handleProfileChange}
                      className="admin-input"
                    />
                  </div>
                  <div>
                    <label className="admin-label">Email</label>
                    <input
                      type="email"
                      value={user?.email}
                      disabled
                      className="admin-input bg-gray-100"
                    />
                  </div>
                  <div>
                    <label className="admin-label">Phone</label>
                    <input
                      type="tel"
                      name="phone"
                      value={profileData.phone}
                      onChange={handleProfileChange}
                      className="admin-input"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-primary hover:bg-secondary text-white font-sub font-semibold py-3 rounded-xl transition flex items-center justify-center gap-2"
                  >
                    <FaSave /> {loading ? "Saving..." : "Save Changes"}
                  </button>
                </form>
              </div>
              <div className="bg-white rounded-2xl shadow-sm p-6">
                <h3 className="font-main text-lg text-primary mb-5 flex items-center gap-2">
                  <FaKey /> Change Password
                </h3>
                <form onSubmit={changePassword} className="space-y-4">
                  <div>
                    <label className="admin-label">Current Password</label>
                    <input
                      type="password"
                      name="currentPassword"
                      value={passwordData.currentPassword}
                      onChange={handlePasswordChange}
                      className="admin-input"
                      required
                    />
                  </div>
                  <div>
                    <label className="admin-label">New Password</label>
                    <input
                      type="password"
                      name="newPassword"
                      value={passwordData.newPassword}
                      onChange={handlePasswordChange}
                      className="admin-input"
                      required
                      minLength="6"
                    />
                  </div>
                  <div>
                    <label className="admin-label">Confirm Password</label>
                    <input
                      type="password"
                      name="confirmPassword"
                      value={passwordData.confirmPassword}
                      onChange={handlePasswordChange}
                      className="admin-input"
                      required
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-secondary hover:bg-pink-700 text-white font-sub font-semibold py-3 rounded-xl transition flex items-center justify-center gap-2"
                  >
                    <FaKey /> {loading ? "Changing..." : "Update Password"}
                  </button>
                </form>
              </div>
            </div>
            <div className="mt-6 bg-white rounded-2xl shadow-sm p-6">
              <h3 className="font-main text-lg text-primary mb-5 flex items-center gap-2">
                <FaBuilding /> Business Information
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="admin-label">Business Name</label>
                  <input
                    type="text"
                    defaultValue="Radhana Art"
                    className="admin-input"
                  />
                </div>
                <div>
                  <label className="admin-label">Tagline</label>
                  <input
                    type="text"
                    defaultValue="Premium Laser Engraving Services"
                    className="admin-input"
                  />
                </div>
                <div>
                  <label className="admin-label">Phone</label>
                  <input
                    type="text"
                    defaultValue="+977 9823939106"
                    className="admin-input"
                  />
                </div>
                <div>
                  <label className="admin-label">Email</label>
                  <input
                    type="email"
                    defaultValue="radhanaart@gmail.com"
                    className="admin-input"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="admin-label">Address</label>
                  <input
                    type="text"
                    defaultValue="Sitapaila, Kathmandu, Nepal"
                    className="admin-input"
                  />
                </div>
                <div>
                  <label className="admin-label">PAN Number</label>
                  <input
                    type="text"
                    placeholder="Your PAN number"
                    className="admin-input"
                  />
                </div>
                <div>
                  <label className="admin-label">VAT Rate (%)</label>
                  <input
                    type="number"
                    defaultValue="13"
                    className="admin-input"
                  />
                </div>
              </div>
              <button className="mt-4 bg-primary hover:bg-secondary text-white font-sub font-semibold px-6 py-3 rounded-xl transition">
                Save Business Settings
              </button>
            </div>
          </main>
        </div>
      </div>
    </>
  );
};

export default AdminSettings;
