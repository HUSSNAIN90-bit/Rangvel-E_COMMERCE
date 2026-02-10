"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  User,
  Mail,
  Phone,
  Lock,
  Camera,
  Save,
  Loader2,
  MapPin,
} from "lucide-react";
import { useAuthStore } from "@/app/lib/authStore";

const SERVER_URL =
  process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:5000";

const ProfileSettings: React.FC = () => {
  const { user, updateProfile, changePassword } = useAuthStore();

  const [activeTab, setActiveTab] = useState("profile");
  const [profileData, setProfileData] = useState({
    name: "",
    email: "",
    address: "",
    city: "",
    postalCode: "",
    mobileNumber: "",
  });
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);

  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMessage, setProfileMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    if (user) {
      setProfileData({
        name: user.name ?? "",
        email: user.email ?? "",
        address: user.address ?? "",
        city: user.city ?? "",
        postalCode: user.postalCode ?? "",
        mobileNumber:
          user.mobileNumber != null ? String(user.mobileNumber) : "",
      });
    }
  }, [user]);

  const handleProfileChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setProfileData((prev) => ({ ...prev, [name]: value }));
    setProfileMessage(null);
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setProfileMessage({ type: "error", text: "Please select an image file." });
      return;
    }
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
    setProfileMessage(null);
  };

  const handleSaveProfile = async () => {
    setProfileSaving(true);
    setProfileMessage(null);
    try {
      if (avatarFile) {
        const formData = new FormData();
        formData.append("avatar", avatarFile);
        formData.append("name", profileData.name);
        formData.append("address", profileData.address);
        formData.append("city", profileData.city);
        formData.append("postalCode", profileData.postalCode);
        formData.append("mobileNumber", profileData.mobileNumber);
        await updateProfile(formData);
      } else {
        await updateProfile({
          name: profileData.name,
          address: profileData.address || undefined,
          city: profileData.city || undefined,
          postalCode: profileData.postalCode || undefined,
          mobileNumber: profileData.mobileNumber
            ? parseInt(profileData.mobileNumber, 10) || undefined
            : undefined,
        });
      }
      setProfileMessage({ type: "success", text: "Profile updated successfully." });
      setAvatarFile(null);
      setAvatarPreview(null);
    } catch (err) {
      setProfileMessage({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to update profile.",
      });
    } finally {
      setProfileSaving(false);
    }
  };

  const handlePasswordChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const { name, value } = e.target;
    setPasswordData((prev) => ({ ...prev, [name]: value }));
    setPasswordMessage(null);
  };

  const handleChangePassword = async () => {
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setPasswordMessage({
        type: "error",
        text: "New password and confirmation do not match.",
      });
      return;
    }
    if (passwordData.newPassword.length < 8) {
      setPasswordMessage({
        type: "error",
        text: "New password must be at least 8 characters.",
      });
      return;
    }
    setPasswordSaving(true);
    setPasswordMessage(null);
    try {
      await changePassword(
        passwordData.currentPassword,
        passwordData.newPassword
      );
      setPasswordMessage({
        type: "success",
        text: "Password changed successfully.",
      });
      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (err) {
      setPasswordMessage({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to change password.",
      });
    } finally {
      setPasswordSaving(false);
    }
  };

  const tabs = [
    { id: "profile", label: "Profile Information" },
    { id: "security", label: "Security" },
    { id: "preferences", label: "Preferences" },
    { id: "notifications", label: "Notifications" },
  ];

  const renderTabContent = () => {
    switch (activeTab) {
      case "profile":
        return (
          <div className="space-y-6">
            {profileMessage && (
              <div
                className={`p-4 rounded-lg ${
                  profileMessage.type === "success"
                    ? "bg-green-50 text-green-800"
                    : "bg-red-50 text-red-800"
                }`}
              >
                {profileMessage.text}
              </div>
            )}

            <div className="flex items-center space-x-6">
              <div className="relative">
                <label className="cursor-pointer block">
                  {avatarPreview || (user?.avatar && !avatarFile) ? (
                    <div className="w-24 h-24 rounded-full overflow-hidden bg-neutral-100 relative">
                      <Image
                        src={
                          avatarPreview ||
                          (user?.avatar?.startsWith("http")
                            ? user?.avatar ?? ""
                            : SERVER_URL + (user?.avatar ?? ""))
                        }
                        alt={user?.name || "Avatar"}
                        width={96}
                        height={96}
                        className="object-cover w-full h-full"
                      />
                    </div>
                  ) : (
                    <div className="w-24 h-24 bg-gold-100 rounded-full flex items-center justify-center">
                      <User className="h-12 w-12 text-gold-600" />
                    </div>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={handleAvatarChange}
                  />
                  <span className="absolute bottom-0 right-0 p-2 bg-gold-600 text-white rounded-full hover:bg-gold-700 transition-colors">
                    <Camera className="h-4 w-4" />
                  </span>
                </label>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-neutral-900">
                  Profile Picture
                </h3>
                <p className="text-sm text-neutral-600">
                  Click the camera icon to upload a new picture
                </p>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-2">
                Full Name
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-neutral-400" />
                <input
                  type="text"
                  name="name"
                  value={profileData.name}
                  onChange={handleProfileChange}
                  className="input-luxury pl-10"
                  placeholder="Your full name"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-2">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-neutral-400" />
                <input
                  type="email"
                  name="email"
                  value={profileData.email}
                  readOnly
                  className="input-luxury pl-10 bg-neutral-50 cursor-not-allowed"
                  title="Email cannot be changed here"
                />
              </div>
              <p className="text-xs text-neutral-500 mt-1">
                Email cannot be changed from this page.
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-2">
                Phone Number
              </label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-neutral-400" />
                <input
                  type="tel"
                  name="mobileNumber"
                  value={profileData.mobileNumber}
                  onChange={handleProfileChange}
                  className="input-luxury pl-10"
                  placeholder="+92 300 1234567"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-2">
                Address
              </label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-neutral-400" />
                <input
                  type="text"
                  name="address"
                  value={profileData.address}
                  onChange={handleProfileChange}
                  className="input-luxury pl-10"
                  placeholder="Street address"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  City
                </label>
                <input
                  type="text"
                  name="city"
                  value={profileData.city}
                  onChange={handleProfileChange}
                  className="input-luxury"
                  placeholder="City"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  Postal Code
                </label>
                <input
                  type="text"
                  name="postalCode"
                  value={profileData.postalCode}
                  onChange={handleProfileChange}
                  className="input-luxury"
                  placeholder="Postal code"
                />
              </div>
            </div>
          </div>
        );

      case "security":
        return (
          <div className="space-y-6">
            {passwordMessage && (
              <div
                className={`p-4 rounded-lg ${
                  passwordMessage.type === "success"
                    ? "bg-green-50 text-green-800"
                    : "bg-red-50 text-red-800"
                }`}
              >
                {passwordMessage.text}
              </div>
            )}

            <div>
              <h3 className="text-lg font-semibold text-neutral-900 mb-4">
                Change Password
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-2">
                    Current Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-neutral-400" />
                    <input
                      type="password"
                      name="currentPassword"
                      value={passwordData.currentPassword}
                      onChange={handlePasswordChange}
                      className="input-luxury pl-10"
                      placeholder="Enter current password"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-2">
                    New Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-neutral-400" />
                    <input
                      type="password"
                      name="newPassword"
                      value={passwordData.newPassword}
                      onChange={handlePasswordChange}
                      className="input-luxury pl-10"
                      placeholder="Enter new password"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-2">
                    Confirm New Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-neutral-400" />
                    <input
                      type="password"
                      name="confirmPassword"
                      value={passwordData.confirmPassword}
                      onChange={handlePasswordChange}
                      className="input-luxury pl-10"
                      placeholder="Confirm new password"
                    />
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={handleChangePassword}
                disabled={passwordSaving}
                className="mt-4 btn-primary flex items-center space-x-2"
              >
                {passwordSaving && (
                  <Loader2 className="h-4 w-4 animate-spin" />
                )}
                <span>{passwordSaving ? "Updating..." : "Change Password"}</span>
              </button>
            </div>

            <div className="border-t border-neutral-200 pt-6">
              <h3 className="text-lg font-semibold text-neutral-900 mb-4">
                Two-Factor Authentication
              </h3>
              <div className="flex items-center justify-between p-4 bg-neutral-50 rounded-lg">
                <div>
                  <div className="font-medium text-neutral-900">
                    SMS Authentication
                  </div>
                  <div className="text-sm text-neutral-600">
                    Receive verification codes via SMS (coming soon)
                  </div>
                </div>
                <label className="relative inline-flex items-center cursor-not-allowed opacity-60">
                  <input type="checkbox" className="sr-only peer" disabled />
                  <div className="w-11 h-6 bg-neutral-200 rounded-full peer peer-checked:bg-gold-600" />
                </label>
              </div>
            </div>
          </div>
        );

      case "preferences":
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-neutral-900 mb-4">
                Shopping Preferences
              </h3>
              <p className="text-sm text-neutral-600 mb-4">
                These options are not saved to your account yet.
              </p>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-2">
                    Preferred Size
                  </label>
                  <select className="input-luxury">
                    <option value="">Select preferred size</option>
                    <option value="XS">XS</option>
                    <option value="S">S</option>
                    <option value="M">M</option>
                    <option value="L">L</option>
                    <option value="XL">XL</option>
                    <option value="XXL">XXL</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-2">
                    Preferred Categories
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    {["Bridal", "Formal", "Casual", "Festive", "Party", "Seasonal"].map(
                      (category) => (
                        <label key={category} className="flex items-center">
                          <input
                            type="checkbox"
                            className="rounded border-neutral-300 text-gold-600 focus:ring-gold-500"
                          />
                          <span className="ml-2 text-sm text-neutral-700">
                            {category}
                          </span>
                        </label>
                      )
                    )}
                  </div>
                </div>
              </div>
            </div>
            <div className="border-t border-neutral-200 pt-6">
              <h3 className="text-lg font-semibold text-neutral-900 mb-4">
                Language & Region
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-2">
                    Language
                  </label>
                  <select className="input-luxury">
                    <option value="en">English</option>
                    <option value="ur">Urdu</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-2">
                    Currency
                  </label>
                  <select className="input-luxury">
                    <option value="PKR">Pakistani Rupee (PKR)</option>
                    <option value="USD">US Dollar (USD)</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        );

      case "notifications":
        return (
          <div className="space-y-6">
            <p className="text-sm text-neutral-600">
              Notification preferences are not saved to your account yet.
            </p>
            <div>
              <h3 className="text-lg font-semibold text-neutral-900 mb-4">
                Email Notifications
              </h3>
              <div className="space-y-4">
                {[
                  {
                    id: "order-updates",
                    label: "Order Updates",
                    description: "Notifications about your order status",
                  },
                  {
                    id: "promotions",
                    label: "Promotions & Offers",
                    description: "Special deals and discounts",
                  },
                  {
                    id: "new-arrivals",
                    label: "New Arrivals",
                    description: "Latest products and collections",
                  },
                  {
                    id: "newsletter",
                    label: "Newsletter",
                    description: "Weekly fashion tips and trends",
                  },
                ].map((notification) => (
                  <div
                    key={notification.id}
                    className="flex items-center justify-between p-4 bg-neutral-50 rounded-lg"
                  >
                    <div>
                      <div className="font-medium text-neutral-900">
                        {notification.label}
                      </div>
                      <div className="text-sm text-neutral-600">
                        {notification.description}
                      </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        className="sr-only peer"
                        defaultChecked
                      />
                      <div className="w-11 h-6 bg-neutral-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-gold-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-neutral-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-gold-600" />
                    </label>
                  </div>
                ))}
              </div>
            </div>
            <div className="border-t border-neutral-200 pt-6">
              <h3 className="text-lg font-semibold text-neutral-900 mb-4">
                SMS Notifications
              </h3>
              <div className="space-y-4">
                {[
                  {
                    id: "sms-order",
                    label: "Order Updates",
                    description: "SMS alerts for order status changes",
                  },
                  {
                    id: "sms-delivery",
                    label: "Delivery Notifications",
                    description: "SMS when your order is out for delivery",
                  },
                ].map((notification) => (
                  <div
                    key={notification.id}
                    className="flex items-center justify-between p-4 bg-neutral-50 rounded-lg"
                  >
                    <div>
                      <div className="font-medium text-neutral-900">
                        {notification.label}
                      </div>
                      <div className="text-sm text-neutral-600">
                        {notification.description}
                      </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        className="sr-only peer"
                        defaultChecked
                      />
                      <div className="w-11 h-6 bg-neutral-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-gold-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-neutral-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-gold-600" />
                    </label>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  const showProfileSave =
    activeTab === "profile" &&
    (profileData.name !== user?.name ||
      profileData.address !== (user?.address ?? "") ||
      profileData.city !== (user?.city ?? "") ||
      profileData.postalCode !== (user?.postalCode ?? "") ||
      profileData.mobileNumber !==
        (user?.mobileNumber != null ? String(user.mobileNumber) : "") ||
      !!avatarFile);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-playfair font-bold text-neutral-900">
          Profile Settings
        </h1>
        <p className="text-neutral-600">
          Manage your account settings and preferences
        </p>
      </div>

      <div className="bg-white rounded-xl shadow-luxury overflow-hidden">
        <div className="border-b border-neutral-200">
          <nav className="flex flex-wrap gap-x-8 px-6">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors duration-300 ${
                  activeTab === tab.id
                    ? "border-gold-500 text-gold-600"
                    : "border-transparent text-neutral-500 hover:text-neutral-700 hover:border-neutral-300"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="p-6">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            {renderTabContent()}
          </motion.div>

          {showProfileSave && (
            <div className="flex justify-end mt-8 pt-6 border-t border-neutral-200">
              <button
                type="button"
                onClick={handleSaveProfile}
                disabled={profileSaving}
                className="btn-primary flex items-center space-x-2"
              >
                {profileSaving ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                <span>{profileSaving ? "Saving..." : "Save Changes"}</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProfileSettings;
