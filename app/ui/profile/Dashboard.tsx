"use client";
import React, { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion';
import Image from 'next/image';
import { Edit, User, Save, X, Loader2, UploadCloud, Lock } from 'lucide-react';
import { useAuthStore } from '@/app/lib/authStore';

export default function Dashboard() {
  const { user, updateProfile, changePassword } = useAuthStore();
  const [userName, setUserName] = useState<string>("");
  const [userEmail, setUserEmail] = useState<string>("");
  const [userAddress, setUserAddress] = useState<string>("");
  const [userCity, setUserCity] = useState<string>("");
  const [userPostalCode, setUserPostalCode] = useState<string>("");
  const [userPhoneNo, setUserPhoneNo] = useState<string>("");
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [success, setSuccess] = useState<string>("");

  // Password change states
  const [showPasswordChange, setShowPasswordChange] = useState<boolean>(false);
  const [currentPassword, setCurrentPassword] = useState<string>("");
  const [newPassword, setNewPassword] = useState<string>("");
  const [confirmPassword, setConfirmPassword] = useState<string>("");
  const [isChangingPassword, setIsChangingPassword] = useState<boolean>(false);

  // For avatar editing
  const [selectedAvatar, setSelectedAvatar] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Store original values to restore on cancel
  const [originalValues, setOriginalValues] = useState({
    name: "",
    address: "",
    city: "",
    postalCode: "",
    mobileNumber: "",
    avatar: ""
  });

  useEffect(() => {
    setUserName(user?.name || "");
    setUserEmail(user?.email || "");
    setUserAddress(user?.address || "");
    setUserCity(user?.city || "");
    setUserPostalCode(user?.postalCode || "");
    setUserPhoneNo(user?.mobileNumber?.toString() || "");
    setAvatarPreview(null); // reset avatar preview when user changes
    setSelectedAvatar(null);
  }, [user]);

  const handleEdit = () => {
    setOriginalValues({
      name: userName,
      address: userAddress,
      city: userCity,
      postalCode: userPostalCode,
      mobileNumber: userPhoneNo,
      avatar: user?.avatar || ""
    });
    setIsEditing(true);
    setError("");
    setSuccess("");
  };

  const handleCancel = () => {
    setUserName(originalValues.name);
    setUserAddress(originalValues.address);
    setUserCity(originalValues.city);
    setUserPostalCode(originalValues.postalCode);
    setUserPhoneNo(originalValues.mobileNumber);
    setSelectedAvatar(null);
    setAvatarPreview(null);
    setIsEditing(false);
    setError("");
    setSuccess("");
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedAvatar(file);
      setAvatarPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Prevent submission if not in editing mode
    if (!isEditing) {
      return;
    }

    setIsLoading(true);
    setError("");
    setSuccess("");

    try {
      // Check if there are any actual changes
      const nameChanged = userName.trim() !== (user?.name || "");
      const addressChanged = userAddress.trim() !== (user?.address || "");
      const cityChanged = userCity.trim() !== (user?.city || "");
      const postalCodeChanged = userPostalCode.trim() !== (user?.postalCode || "");
      const phoneChanged = userPhoneNo.trim() !== (user?.mobileNumber?.toString() || "");
      const avatarChanged = !!selectedAvatar;

      // If no changes, just exit edit mode without updating
      if (!nameChanged && !addressChanged && !cityChanged && !postalCodeChanged && !phoneChanged && !avatarChanged) {
        setIsEditing(false);
        setIsLoading(false);
        return;
      }

      let updateData: any = {};

      // Name is required, so always include it if it's not empty
      const trimmedName = userName.trim();
      if (trimmedName.length > 0) {
        updateData.name = trimmedName;
      }

      // Address - include if it meets minimum length or send null to clear
      const trimmedAddress = userAddress.trim();
      if (trimmedAddress.length > 0) {
        updateData.address = trimmedAddress;
      } else {
        // Send null to allow clearing the address
        updateData.address = null as any;
      }

      // City
      const trimmedCity = userCity.trim();
      if (trimmedCity.length > 0) {
        updateData.city = trimmedCity;
      } else {
        updateData.city = null as any;
      }

      // Postal Code
      const trimmedPostalCode = userPostalCode.trim();
      if (trimmedPostalCode.length > 0) {
        updateData.postalCode = trimmedPostalCode;
      } else {
        updateData.postalCode = null as any;
      }

      // Mobile number - include if valid or send null to clear
      const trimmedPhone = userPhoneNo.trim();
      if (trimmedPhone.length > 0) {
        // Validate it's a valid number
        const phoneNum = parseInt(trimmedPhone, 10);
        if (!isNaN(phoneNum) && phoneNum > 0) {
          updateData.mobileNumber = phoneNum;
        } else {
          throw new Error("Please enter a valid phone number");
        }
      } else {
        // Send null to allow clearing the phone number
        updateData.mobileNumber = null as any;
      }

      // Check for avatar
      if (selectedAvatar) {
        // Create FormData for file upload
        const formData = new FormData();

        // Append text fields
        if (updateData.name) {
          formData.append("name", updateData.name);
        }
        if (updateData.address !== undefined) {
          formData.append("address", updateData.address === null ? "" : updateData.address);
        }
        if (updateData.city !== undefined) {
          formData.append("city", updateData.city === null ? "" : updateData.city);
        }
        if (updateData.postalCode !== undefined) {
          formData.append("postalCode", updateData.postalCode === null ? "" : updateData.postalCode);
        }
        if (updateData.mobileNumber !== undefined) {
          formData.append("mobileNumber", updateData.mobileNumber === null ? "" : String(updateData.mobileNumber));
        }

        // Append avatar file
        formData.append("avatar", selectedAvatar);

        await updateProfile(formData as any);
      } else {
        await updateProfile(updateData);
      }

      setSuccess("Profile updated successfully!");
      setIsEditing(false);
      setSelectedAvatar(null);
      setAvatarPreview(null);
      setTimeout(() => setSuccess(""), 3000);
    } catch (err: any) {
      setError(err.message || "Failed to update profile. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  // Instead of the previous renderUserAvatar, do the logic inline below, using selectedAvatar/preview if in edit mode
  const renderUserAvatar = () => {
    // EDIT MODE: Show preview/avatar file upload
    if (isEditing) {
      return (
        <div className="flex flex-col items-center justify-center w-full h-full relative">
          <label
            htmlFor="avatar-upload"
            className="cursor-pointer w-full h-full flex flex-col items-center justify-center"
          >
            <div className="w-full h-full flex items-center justify-center">
              {avatarPreview ? (
                // show preview if there is one
                <img
                  src={avatarPreview}
                  alt="Profile Preview"
                  className=" w-full h-full object-cover"
                />
              ) : user?.avatar ? (
                user.avatar.startsWith("http") ? (
                  <img
                    src={user.avatar}
                    alt={user.name}
                    className=" w-full h-full object-cover"
                  />
                ) : (
                  <Image
                    src={`${process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:5000"}${user.avatar}`}
                    alt={user.name}
                    width={100}
                    height={100}
                    className=" object-cover"
                  />
                )
              ) : (
                <User className="h-20 w-20 text-gray-400" />
              )}
            </div>
            <div className="absolute bottom-2 right-2 bg-white rounded-full shadow-lg p-1 flex items-center justify-center border border-gray-200">
              <UploadCloud className="w-5 h-5 text-indigo-500" />
            </div>
            <input
              id="avatar-upload"
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              ref={fileInputRef}
              disabled={isLoading}
              onChange={handleAvatarChange}
            />
          </label>
          <div className='mt-2 text-xs text-gray-500'>
            Click to change profile photo
          </div>
        </div>
      );
    }

    // VIEW MODE: Show normal
    if (user?.avatar) {
      if (user.avatar.startsWith("http")) {
        return (
          <img
            src={user.avatar}
            alt={user.name}
            className=" w-full h-full object-cover"
          />
        );
      } else {
        return (
          <Image
            src={
              `${process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:5000"}${user.avatar}`
            }
            alt={user.name}
            width={100}
            height={100}
            className="w-full h-full object-cover"
          />
        );
      }
    }
    return <User className="h-20 w-20 text-gray-400" />;
  };

  return (
    <section className='bg-white w-full h-full rounded-lg px-4 sm:px-6 md:px-12 lg:px-20 py-6 sm:py-8 md:py-10 overflow-auto'>
      <h2 className='text-2xl sm:text-3xl font-bold'>My Profile</h2>

      {/* Success/Error Messages */}
      {success && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-4 p-3 bg-green-100 border border-green-400 text-green-700 rounded-md"
        >
          {success}
        </motion.div>
      )}
      {error && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-md"
        >
          {error}
        </motion.div>
      )}

      <div className='flex flex-col-reverse lg:flex-row justify-between gap-8 mt-6 sm:mt-8 md:mt-10'>
        <form onSubmit={handleSubmit} className='flex flex-col gap-5 flex-1 max-w-full lg:max-w-2xl' noValidate>
          <div className='flex flex-col gap-2'>
            <label className='text-sm sm:text-md font-semibold'>Full Name</label>
            <div className='w-full max-w-full sm:max-w-md'>
              <input
                type="text"
                className='input-luxury w-full py-3 px-5'
                value={userName}
                disabled={!isEditing}
                onChange={(e) => setUserName(e.target.value)}
                required
              />
            </div>
          </div>
          <div className='flex flex-col gap-2'>
            <label className='text-sm sm:text-md font-semibold'>Email:</label>
            <div className='w-full max-w-full sm:max-w-md'>
              <input
                type="email"
                className='input-luxury w-full py-3 px-5'
                value={userEmail}
                disabled
                readOnly
              />
            </div>
            <p className='text-xs text-gray-500'>Email cannot be changed</p>
          </div>
          <div className='flex flex-col gap-2'>
            <label className='text-sm sm:text-md font-semibold'>Phone no:</label>
            <div className='w-full max-w-full sm:max-w-md'>
              <input
                type="tel"
                className='input-luxury w-full px-5 py-3'
                value={userPhoneNo}
                disabled={!isEditing}
                onChange={(e) => setUserPhoneNo(e.target.value)}
              />
            </div>
          </div>
          <div className='flex flex-col gap-2'>
            <label className='text-sm sm:text-md font-semibold'>Address:</label>
            <div className='w-full max-w-full sm:max-w-lg'>
              <textarea
                className='input-luxury w-full min-h-[100px] resize-y px-5 py-3'
                rows={4}
                value={userAddress}
                disabled={!isEditing}
                onChange={(e) => setUserAddress(e.target.value)}
              />
            </div>
          </div>
          <div className='flex flex-col sm:flex-row gap-4'>
            <div className='flex flex-col gap-2 flex-1'>
              <label className='text-sm sm:text-md font-semibold'>City:</label>
              <div className='w-full'>
                <input
                  type="text"
                  className='input-luxury w-full py-3 px-10'
                  value={userCity}
                  disabled={!isEditing}
                  onChange={(e) => setUserCity(e.target.value)}
                />
              </div>
            </div>
            <div className='flex flex-col gap-2 flex-1'>
              <label className='text-sm sm:text-md font-semibold'>Postal Code:</label>
              <div className='w-full'>
                <input
                  type="text"
                  className='input-luxury w-full py-3 px-5'
                  value={userPostalCode}
                  disabled={!isEditing}
                  onChange={(e) => setUserPostalCode(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className='flex flex-col sm:flex-row gap-3 mt-5'>
            {!isEditing ? (
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  handleEdit();
                }}
                className='btn-primary items-center flex gap-2 w-full sm:w-fit justify-center'
              >
                <Edit className='w-4 h-4' />
                <span>Edit</span>
              </button>
            ) : (
              <>
                <button
                  type="submit"
                  disabled={isLoading}
                  className='btn-primary items-center flex gap-2 w-full sm:w-fit justify-center disabled:opacity-50 disabled:cursor-not-allowed'
                >
                  {isLoading ? (
                    <>
                      <Loader2 className='w-4 h-4 animate-spin' />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <>
                      <Save className='w-4 h-4' />
                      <span>Save Changes</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleCancel}
                  disabled={isLoading}
                  className='px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 items-center flex gap-2 w-full sm:w-fit justify-center disabled:opacity-50 disabled:cursor-not-allowed transition-colors'
                >
                  <X className='w-4 h-4' />
                  <span>Cancel</span>
                </button>
              </>
            )}
          </div>
        </form>

        <div className='flex justify-center lg:justify-end items-start'>
          <div className='w-32 h-32 sm:w-40 sm:h-40 md:w-48 md:h-48 rounded-full bg-gray-100 flex justify-center items-center overflow-hidden shadow-md relative'>
            {renderUserAvatar()}
          </div>
        </div>
      </div>

      {/* Password Change Section */}
      <div className='mt-8 pt-8 border-t border-gray-200'>
        <div className='flex items-center justify-between mb-4'>
          <h3 className='text-xl font-semibold'>Change Password</h3>
          <button
            type="button"
            onClick={() => {
              setShowPasswordChange(!showPasswordChange);
              setCurrentPassword("");
              setNewPassword("");
              setConfirmPassword("");
              setError("");
            }}
            className='text-sm text-indigo-600 hover:text-indigo-800 font-medium'
          >
            {showPasswordChange ? 'Cancel' : 'Change Password'}
          </button>
        </div>

        {showPasswordChange && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setIsChangingPassword(true);
              setError("");
              setSuccess("");

              try {
                if (newPassword !== confirmPassword) {
                  throw new Error("New passwords do not match");
                }

                if (newPassword.length < 8) {
                  throw new Error("Password must be at least 8 characters long");
                }

                await changePassword(currentPassword, newPassword);
                setSuccess("Password changed successfully!");
                setCurrentPassword("");
                setNewPassword("");
                setConfirmPassword("");
                setShowPasswordChange(false);
                setTimeout(() => setSuccess(""), 3000);
              } catch (err: any) {
                setError(err.message || "Failed to change password. Please try again.");
              } finally {
                setIsChangingPassword(false);
              }
            }}
            className='flex flex-col gap-4 max-w-md'
          >
            <div className='flex flex-col gap-2'>
              <label className='text-sm font-semibold'>Current Password</label>
              <div className='relative'>
                <Lock className='absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400' />
                <input
                  type="password"
                  className='input-luxury w-full pl-10 pr-12 py-3'
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  required
                  placeholder="Enter current password"
                />
              </div>
            </div>
            <div className='flex flex-col gap-2'>
              <label className='text-sm font-semibold'>New Password</label>
              <div className='relative'>
                <Lock className='absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400' />
                <input
                  type="password"
                  className='input-luxury w-full pl-12 py-3 pr-12'
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                  minLength={8}
                  placeholder="Enter new password (min 8 characters)"
                />
              </div>
            </div>
            <div className='flex flex-col gap-2'>
              <label className='text-sm font-semibold'>Confirm New Password</label>
              <div className='relative'>
                <Lock className='absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400' />
                <input
                  type="password"
                  className='pl-12 pr-10 py-3 input-luxury w-full'
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  minLength={8}
                  placeholder="Confirm new password"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={isChangingPassword}
              className='btn-primary items-center flex gap-2 w-fit justify-center disabled:opacity-50 disabled:cursor-not-allowed mt-2'
            >
              {isChangingPassword ? (
                <>
                  <Loader2 className='w-4 h-4 animate-spin' />
                  <span>Changing...</span>
                </>
              ) : (
                <>
                  <Lock className='w-4 h-4' />
                  <span>Change Password</span>
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </section>
  )
}
