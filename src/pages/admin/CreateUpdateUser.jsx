import React, { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  FaUserPlus,
  FaEnvelope,
  FaMapMarkerAlt,
  FaShieldAlt,
  FaHeartbeat,
  FaCalendarAlt,
  FaEye,
  FaCheckCircle,
  FaTimes,
  FaSave,
  FaUser,
  FaCamera,
} from "react-icons/fa";

import AdminLayout from "../../layouts/AdminLayout";
import { ADMIN_ACCOUNT } from "../../config/adminConfig";

const STORAGE_KEYS = {
  students: "smartEducationStudents",
  teachers: "smartEducationTeachers",
  admins: "smartEducationAdmins",
  admin: "smartEducationAdmin",
  session: "smartEducationSession",
};

const readJSON = (key, fallback) => {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
};

const writeJSON = (key, value) => {
  localStorage.setItem(key, JSON.stringify(value));
};

const normalizeEmail = (email = "") => email.trim().toLowerCase();

const getUserName = (user) =>
  user?.fullName || user?.name || user?.username || "";

const getUserEmail = (user) => user?.email || user?.emailAddress || "";

const getUserId = (user) =>
  user?.id ||
  user?._id ||
  user?.userId ||
  user?.studentId ||
  user?.teacherId ||
  user?.adminId;

const getUserRole = (user, key) => {
  if (user?.role) return user.role.toLowerCase();

  if (key === STORAGE_KEYS.students) return "student";
  if (key === STORAGE_KEYS.teachers) return "teacher";
  if (key === STORAGE_KEYS.admins) return "admin";
  if (key === STORAGE_KEYS.admin) return "admin";

  return "student";
};

const getStatus = (user) => {
  if (user?.status) return user.status;

  if (user?.isActive === false) return "Inactive";

  return "Active";
};

const getCollectionKey = (role) => {
  switch (role.toLowerCase()) {
    case "teacher":
      return STORAGE_KEYS.teachers;
    case "admin":
      return STORAGE_KEYS.admins;
    default:
      return STORAGE_KEYS.students;
  }
};

const getAllUsers = () => {
  const collections = [
    STORAGE_KEYS.students,
    STORAGE_KEYS.teachers,
    STORAGE_KEYS.admins,
  ];

  const users = [];

  collections.forEach((key) => {
    const list = readJSON(key, []);

    if (!Array.isArray(list)) return;

    list.forEach((user) => {
      users.push({
        ...user,
        role: getUserRole(user, key),
        _sourceKey: key,
      });
    });
  });

  const mainAdmin = readJSON(STORAGE_KEYS.admin, null);

  if (mainAdmin && typeof mainAdmin === "object") {
    users.push({
      ...mainAdmin,
      role: "admin",
      _sourceKey: STORAGE_KEYS.admin,
      isPrimaryAdmin: true,
    });
  }

  return users;
};

const CreateUpdateUser = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const session = readJSON(STORAGE_KEYS.session, {});

  const currentEmail = normalizeEmail(session.email);
  const primaryAdminEmail = normalizeEmail(ADMIN_ACCOUNT.email);

  const isPrimaryAdmin =
    session.isAuthenticated === true &&
    session.role?.toLowerCase() === "admin" &&
    currentEmail === primaryAdminEmail;

  const selectedUser = location.state?.user || null;
  const isEditProfile = location.state?.editProfile === true;

  const isEditing = Boolean(selectedUser) || isEditProfile;

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    role: "student",
    status: "Active",
    address: "",
  });

  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const [users, setUsers] = useState([]);

  // Profile Image State
  const [profileImage, setProfileImage] = useState("");
  const [imageError, setImageError] = useState("");

  const isMainAdminAccount =
    normalizeEmail(formData.email) === primaryAdminEmail;

  const canEditSensitiveFields = isPrimaryAdmin && !isMainAdminAccount;

  const canEditNameAndAddress = isPrimaryAdmin || isEditProfile;

  useEffect(() => {
    loadUsers();

    if (isEditProfile) {
      const admin = readJSON(STORAGE_KEYS.admin, {});
      const currentUser =
        admin && normalizeEmail(getUserEmail(admin)) === currentEmail
          ? {
              ...admin,
              _sourceKey: STORAGE_KEYS.admin,
              isPrimaryAdmin: true,
            }
          : getAllUsers().find(
              (user) => normalizeEmail(getUserEmail(user)) === currentEmail,
            );

      if (currentUser) {
        setFormData({
          fullName: getUserName(currentUser),
          email: getUserEmail(currentUser),
          role: getUserRole(currentUser, currentUser._sourceKey),
          status: getStatus(currentUser),
          address: currentUser.address || "",
        });

        setProfileImage(currentUser.profileImage || "");
      }

      return;
    }

    if (selectedUser) {
      setFormData({
        fullName: getUserName(selectedUser),
        email: getUserEmail(selectedUser),
        role: getUserRole(selectedUser, selectedUser._sourceKey),
        status: getStatus(selectedUser),
        address: selectedUser.address || "",
      });

      setProfileImage(selectedUser.profileImage || "");
    }
  }, []);

  const loadUsers = () => {
    setUsers(getAllUsers());
  };

  const previewInitials = useMemo(() => {
    const parts = formData.fullName.trim().split(/\s+/).filter(Boolean);

    if (!parts.length) return "Img";

    return parts
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join("");
  }, [formData.fullName]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [name]: "",
    }));
  };

  // Handle Profile Image Selection
  const handleProfileImageChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setImageError("Please select a valid image.");
      event.target.value = "";
      return;
    }

    // Maximum image size: 1MB
    if (file.size > 1024 * 1024) {
      setImageError("Image size must be less than 1MB.");
      event.target.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onloadend = () => {
      if (typeof reader.result === "string") {
        setProfileImage(reader.result);
        setImageError("");
      }
    };

    reader.onerror = () => {
      setImageError("Unable to read the selected image.");
    };

    reader.readAsDataURL(file);
  };

  // Remove Profile Image
  const removeProfileImage = () => {
    setProfileImage("");
    setImageError("");

    const input = document.getElementById("profileImageInput");

    if (input) {
      input.value = "";
    }
  };

  const validateForm = () => {
    const nextErrors = {};

    if (!formData.fullName.trim()) {
      nextErrors.fullName = "Full name is required.";
    }

    if (!formData.email.trim()) {
      nextErrors.email = "Email address is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      nextErrors.email = "Please enter a valid email address.";
    }

    const duplicate = users.find((user) => {
      const sameEmail =
        normalizeEmail(getUserEmail(user)) === normalizeEmail(formData.email);

      const sameUser =
        selectedUser &&
        String(getUserId(user)) === String(getUserId(selectedUser));

      const isCurrentProfile =
        isEditProfile && normalizeEmail(getUserEmail(user)) === currentEmail;

      return sameEmail && !sameUser && !isCurrentProfile;
    });

    if (duplicate) {
      nextErrors.email = "This email address is already registered.";
    }

    if (!formData.address.trim()) {
      nextErrors.address = "Address is required.";
    }

    setErrors(nextErrors);

    return Object.keys(nextErrors).length === 0;
  };

  const updateSession = (email, name) => {
    const updatedSession = {
      ...session,
      email,
      name,
      fullName: name,
    };

    writeJSON(STORAGE_KEYS.session, updatedSession);
  };

  const saveUser = () => {
    if (!validateForm()) return;

    if (!isPrimaryAdmin && !isEditProfile) {
      alert("You are not allowed to create or update users.");
      return;
    }

    if (isEditing && !isPrimaryAdmin && !isEditProfile) {
      alert("Only the primary admin can update users.");
      return;
    }

    setSaving(true);

    try {
      const allUsers = getAllUsers();

      const existingUser = isEditProfile
        ? allUsers.find(
            (user) => normalizeEmail(getUserEmail(user)) === currentEmail,
          )
        : selectedUser;

      if (isEditProfile && !existingUser) {
        alert("Your profile could not be found.");
        setSaving(false);
        return;
      }

      if (
        existingUser?.isPrimaryAdmin &&
        normalizeEmail(formData.email) !== primaryAdminEmail
      ) {
        alert("The primary admin email cannot be changed here.");
        setSaving(false);
        return;
      }

      const originalRole = existingUser
        ? getUserRole(existingUser, existingUser._sourceKey)
        : formData.role;

      const finalRole = isEditProfile
        ? originalRole
        : canEditSensitiveFields
          ? formData.role
          : originalRole;

      const finalStatus = isEditProfile
        ? getStatus(existingUser)
        : canEditSensitiveFields
          ? formData.status
          : existingUser
            ? getStatus(existingUser)
            : "Active";

      const finalName = canEditNameAndAddress
        ? formData.fullName.trim()
        : getUserName(existingUser);

      const finalAddress = canEditNameAndAddress
        ? formData.address.trim()
        : existingUser?.address || "";

      const finalEmail = formData.email.trim();

      const finalProfileImage = canEditNameAndAddress
        ? profileImage
        : existingUser?.profileImage || "";

      const updatedRecord = {
        ...(existingUser || {}),
        id: getUserId(existingUser) || `user_${Date.now()}`,
        name: finalName,
        fullName: finalName,
        email: finalEmail,
        address: finalAddress,
        profileImage: finalProfileImage,
        role: finalRole,
        status: finalStatus,
        isActive: finalStatus === "Active",
        updatedAt: new Date().toISOString(),
        ...(existingUser
          ? {}
          : {
              createdAt: new Date().toISOString(),
              password: "",
            }),
      };

      if (isEditProfile && existingUser?._sourceKey === STORAGE_KEYS.admin) {
        writeJSON(STORAGE_KEYS.admin, updatedRecord);
        updateSession(finalEmail, finalName);
      } else if (existingUser) {
        const oldKey = existingUser._sourceKey;
        const newKey = getCollectionKey(finalRole);

        if (oldKey === STORAGE_KEYS.admin) {
          alert("The primary admin account cannot be moved.");
          setSaving(false);
          return;
        }

        const oldList = readJSON(oldKey, []);

        if (oldKey === newKey) {
          const updatedList = oldList.map((user) =>
            String(getUserId(user)) === String(getUserId(existingUser))
              ? updatedRecord
              : user,
          );

          writeJSON(oldKey, updatedList);
        } else {
          const filteredOldList = oldList.filter(
            (user) =>
              String(getUserId(user)) !== String(getUserId(existingUser)),
          );

          writeJSON(oldKey, filteredOldList);

          const newList = readJSON(newKey, []);
          writeJSON(newKey, [...newList, updatedRecord]);
        }

        if (
          isEditProfile ||
          normalizeEmail(getUserEmail(existingUser)) === currentEmail
        ) {
          updateSession(finalEmail, finalName);
        }
      } else {
        const targetKey = getCollectionKey(finalRole);
        const targetList = readJSON(targetKey, []);

        writeJSON(targetKey, [...targetList, updatedRecord]);
      }

      loadUsers();

      alert(
        isEditProfile
          ? "Your profile has been updated successfully."
          : existingUser
            ? "User updated successfully."
            : "New user created successfully.",
      );

      navigate(-1);
    } catch (error) {
      console.error("User save error:", error);
      alert("Something went wrong while saving the user.");
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    if (isEditing) {
      const user = isEditProfile
        ? getAllUsers().find(
            (item) => normalizeEmail(getUserEmail(item)) === currentEmail,
          )
        : selectedUser;

      if (!user) return;

      setFormData({
        fullName: getUserName(user),
        email: getUserEmail(user),
        role: getUserRole(user, user._sourceKey),
        status: getStatus(user),
        address: user.address || "",
      });

      setProfileImage(user.profileImage || "");
    } else {
      setFormData({
        fullName: "",
        email: "",
        role: "student",
        status: "Active",
        address: "",
      });

      setProfileImage("");
    }

    setImageError("");

    const input = document.getElementById("profileImageInput");

    if (input) {
      input.value = "";
    }

    setErrors({});
  };

  const roleLabel = {
    student: "Student",
    teacher: "Teacher",
    admin: "Admin",
  };

  return (
    <AdminLayout>
      <div className="min-h-screen px-4 py-6 sm:px-6 lg:px-8">
        {/* Page Heading */}
        <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#c4d8e7]/50 text-[#2d526f]">
              <FaUserPlus className="text-3xl" />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-[#263F52] sm:text-3xl">
                {isEditProfile
                  ? "Edit Profile"
                  : isEditing
                    ? "Update User"
                    : "Create / Update User"}
              </h1>

              <p className="mt-1 text-sm text-[#5f839b] sm:text-base">
                {isEditProfile
                  ? "Update your personal information"
                  : "Add a new user or update existing user information"}
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-[#c4d8e7] bg-white px-4 py-3 text-sm text-[#5f839b] shadow-sm">
            <span className="text-[#2d526f]">Home</span>
            <span className="mx-2">/</span>
            User Management
            <span className="mx-2">/</span>
            <span className="font-semibold text-[#263F52]">
              {isEditing ? "Update User" : "Add User"}
            </span>
          </div>
        </div>

        {/* Main Card */}
        <div className="grid grid-cols-1 gap-6 rounded-3xl border border-[#dce8f0] bg-white p-5 shadow-sm lg:grid-cols-[minmax(0,2fr)_minmax(300px,0.9fr)] lg:p-7">
          {/* User Form */}
          <div className="lg:border-r lg:border-[#dce8f0] lg:pr-7">
            <div className="mb-7 flex items-center gap-4 border-b border-[#e4edf3] pb-5">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#c4d8e7]/40 text-[#2d526f]">
                <FaUserPlus className="text-xl" />
              </div>

              <h2 className="text-xl font-bold text-[#263F52]">
                User Information
              </h2>
            </div>

            {/* Profile Picture */}
            <div className="mb-7 rounded-2xl border border-[#dce8f0] bg-[#f5f9fc] p-5">
              <div className="flex flex-col items-center gap-5 sm:flex-row">
                <div className="flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-gradient-to-br from-[#5f839b] to-[#2d526f] text-3xl font-bold text-white shadow-md">
                  {profileImage ? (
                    <img
                      src={profileImage}
                      alt="User profile"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    previewInitials
                  )}
                </div>

                <div className="text-center sm:text-left">
                  <h3 className="text-base font-bold text-[#263F52]">
                    Profile Picture
                  </h3>

                  <p className="mt-1 text-sm text-[#5f839b]">
                    Upload or change the user's profile photo.
                  </p>

                  <div className="mt-4 flex flex-wrap justify-center gap-3 sm:justify-start">
                    <label
                      htmlFor="profileImageInput"
                      className={`inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#5f839b] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#2d526f] ${
                        isEditing && !canEditNameAndAddress
                          ? "pointer-events-none opacity-50"
                          : ""
                      }`}
                    >
                      <FaCamera />
                      {profileImage ? "Change Picture" : "Upload Picture"}
                    </label>

                    <input
                      id="profileImageInput"
                      type="file"
                      accept="image/*"
                      onChange={handleProfileImageChange}
                      disabled={isEditing && !canEditNameAndAddress}
                      className="hidden"
                    />

                    {profileImage && (
                      <button
                        type="button"
                        onClick={removeProfileImage}
                        disabled={isEditing && !canEditNameAndAddress}
                        className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <FaTimes />
                        Remove
                      </button>
                    )}
                  </div>

                  <p className="mt-2 text-xs text-[#91a8b8]">
                    JPG, PNG or other image formats. Maximum size: 1MB.
                  </p>

                  {imageError && (
                    <p className="mt-2 text-xs text-red-500">{imageError}</p>
                  )}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-x-5 gap-y-5 sm:grid-cols-2">
              {/* Full Name */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#263F52]">
                  Full Name <span className="text-red-500">*</span>
                </label>

                <div className="relative">
                  <FaUser className="absolute left-4 top-1/2 -translate-y-1/2 text-[#5f839b]" />

                  <input
                    type="text"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                    disabled={isEditing && !canEditNameAndAddress}
                    placeholder="Enter full name"
                    className="w-full rounded-xl border border-[#d5e2eb] bg-white py-3 pl-11 pr-4 text-sm text-[#263F52] outline-none transition placeholder:text-[#91a8b8] focus:border-[#5f839b] focus:ring-2 focus:ring-[#c4d8e7]/50 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
                  />
                </div>

                {errors.fullName && (
                  <p className="mt-1 text-xs text-red-500">{errors.fullName}</p>
                )}
              </div>

              {/* Email */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#263F52]">
                  Email Address <span className="text-red-500">*</span>
                </label>

                <div className="relative">
                  <FaEnvelope className="absolute left-4 top-1/2 -translate-y-1/2 text-[#5f839b]" />

                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Enter email address"
                    className="w-full rounded-xl border border-[#d5e2eb] bg-white py-3 pl-11 pr-4 text-sm text-[#263F52] outline-none transition placeholder:text-[#91a8b8] focus:border-[#5f839b] focus:ring-2 focus:ring-[#c4d8e7]/50"
                  />
                </div>

                {errors.email && (
                  <p className="mt-1 text-xs text-red-500">{errors.email}</p>
                )}
              </div>

              {/* Role */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#263F52]">
                  Role
                </label>

                <div className="relative">
                  <FaShieldAlt className="absolute left-4 top-1/2 -translate-y-1/2 text-[#5f839b]" />

                  <select
                    name="role"
                    value={formData.role}
                    onChange={handleChange}
                    disabled={!canEditSensitiveFields}
                    className="w-full appearance-none rounded-xl border border-[#d5e2eb] bg-white py-3 pl-11 pr-10 text-sm text-[#263F52] outline-none transition focus:border-[#5f839b] focus:ring-2 focus:ring-[#c4d8e7]/50 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
                  >
                    <option value="student">Student</option>
                    <option value="teacher">Teacher</option>
                    <option value="admin">Admin</option>
                  </select>

                  <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[#5f839b]">
                    ▾
                  </span>
                </div>
              </div>

              {/* Status */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#263F52]">
                  Status
                </label>

                <div className="relative">
                  <FaHeartbeat className="absolute left-4 top-1/2 -translate-y-1/2 text-[#5f839b]" />

                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                    disabled={!canEditSensitiveFields}
                    className="w-full appearance-none rounded-xl border border-[#d5e2eb] bg-white py-3 pl-11 pr-10 text-sm text-[#263F52] outline-none transition focus:border-[#5f839b] focus:ring-2 focus:ring-[#c4d8e7]/50 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                    <option value="Pending">Pending</option>
                  </select>

                  <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[#5f839b]">
                    ▾
                  </span>
                </div>
              </div>

              {/* Address */}
              <div className="sm:col-span-2">
                <label className="mb-2 block text-sm font-semibold text-[#263F52]">
                  Address <span className="text-red-500">*</span>
                </label>

                <div className="relative">
                  <FaMapMarkerAlt className="absolute left-4 top-4 text-[#5f839b]" />

                  <textarea
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    disabled={isEditing && !canEditNameAndAddress}
                    rows={3}
                    placeholder="Enter address..."
                    className="w-full resize-y rounded-xl border border-[#d5e2eb] bg-white py-3 pl-11 pr-4 text-sm text-[#263F52] outline-none transition placeholder:text-[#91a8b8] focus:border-[#5f839b] focus:ring-2 focus:ring-[#c4d8e7]/50 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
                  />
                </div>

                {errors.address && (
                  <p className="mt-1 text-xs text-red-500">{errors.address}</p>
                )}
              </div>
            </div>

            {/* Form Actions */}
            <div className="mt-7 flex flex-wrap justify-end gap-3 border-t border-[#e4edf3] pt-5">
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="flex items-center gap-2 rounded-xl border border-[#9bb6c9] bg-white px-6 py-3 text-sm font-semibold text-[#2d526f] transition hover:bg-[#f2f7fa]"
              >
                <FaTimes />
                Cancel
              </button>

              <button
                type="button"
                onClick={handleReset}
                className="rounded-xl border border-[#c4d8e7] bg-[#f5f9fc] px-5 py-3 text-sm font-semibold text-[#2d526f] transition hover:bg-[#eaf2f8]"
              >
                Reset
              </button>

              <button
                type="button"
                onClick={saveUser}
                disabled={saving}
                className="flex items-center gap-2 rounded-xl bg-[#5f839b] px-7 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#2d526f] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <FaCheckCircle />
                {saving
                  ? "Saving..."
                  : isEditProfile
                    ? "Save Profile"
                    : isEditing
                      ? "Update User"
                      : "Save User"}
              </button>
            </div>
          </div>

          {/* User Preview */}
          <aside>
            <div className="rounded-2xl border border-[#e1ebf2] bg-[#f5f9fc] p-5">
              <div className="mb-7 flex items-center gap-3">
                <FaEye className="text-xl text-[#2d526f]" />

                <h2 className="text-lg font-bold text-[#263F52]">
                  User Preview
                </h2>
              </div>

              <div className="flex flex-col items-center border-b border-[#dce8f0] pb-7 text-center">
                <div className="flex h-28 w-28 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-[#5f839b] to-[#2d526f] text-4xl font-semibold text-white shadow-md">
                  {profileImage ? (
                    <img
                      src={profileImage}
                      alt="Profile Preview"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    previewInitials
                  )}
                </div>

                <h3 className="mt-4 text-xl font-bold text-[#263F52]">
                  {formData.fullName || "Name "}
                </h3>

                <p className="mt-1 break-all text-sm text-[#5f839b]">
                  {formData.email || "your.name@gmail.com"}
                </p>
              </div>

              <div className="space-y-5 py-6">
                <div className="flex items-center justify-between gap-3">
                  <span className="flex items-center gap-3 text-sm text-[#5f839b]">
                    <FaShieldAlt className="text-lg" />
                    Role
                  </span>

                  <span className="text-sm font-semibold text-[#263F52]">
                    {roleLabel[formData.role] || "Student"}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <span className="flex items-center gap-3 text-sm text-[#5f839b]">
                    <FaHeartbeat className="text-lg" />
                    Status
                  </span>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      formData.status === "Active"
                        ? "bg-emerald-100 text-emerald-700"
                        : formData.status === "Pending"
                          ? "bg-amber-100 text-amber-700"
                          : "bg-rose-100 text-rose-700"
                    }`}
                  >
                    {formData.status}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <span className="flex items-center gap-3 text-sm text-[#5f839b]">
                    <FaCalendarAlt className="text-lg" />
                    Joined
                  </span>

                  <span className="text-sm font-semibold text-[#263F52]">
                    {selectedUser?.createdAt
                      ? new Date(selectedUser.createdAt).toLocaleDateString()
                      : "New User"}
                  </span>
                </div>
              </div>

              {formData.address && (
                <div className="border-t border-[#dce8f0] pt-4">
                  <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#2d526f]">
                    <FaMapMarkerAlt />
                    Address
                  </p>

                  <p className="break-words text-sm leading-6 text-[#5f839b]">
                    {formData.address}
                  </p>
                </div>
              )}
            </div>

            {!isPrimaryAdmin && !isEditProfile && (
              <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-800">
                Only the primary administrator can create users or change roles
                and account statuses.
              </p>
            )}
          </aside>
        </div>
      </div>
    </AdminLayout>
  );
};

export default CreateUpdateUser;
