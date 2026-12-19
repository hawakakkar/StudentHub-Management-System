import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import AdminLayout from "../../layouts/AdminLayout";
import { ADMIN_ACCOUNT } from "../../config/adminConfig";
import {
  FaUsers,
  FaUserGraduate,
  FaChalkboardTeacher,
  FaUserShield,
  FaSearch,
  FaPlus,
  FaEye,
  FaEdit,
  FaTrash,
  FaTimes,
  FaFilter,
  FaChevronLeft,
  FaChevronRight,
  FaUser,
  FaEnvelope,
  FaCalendarAlt,
} from "react-icons/fa";

// LocalStorage keys used by the EduSphere project
const STORAGE_KEYS = {
  students: "smartEducationStudents",
  teachers: "smartEducationTeachers",
  admins: "smartEducationAdmins",
  admin: "smartEducationAdmin",
};

const COLORS = {
  primary: "#5f839b",
  dark: "#2d526f",
  light: "#c4d8e7",
  text: "#263F52",
  beige: "#A68868",
};

const readJSON = (key, fallback = []) => {
  try {
    const value = localStorage.getItem(key);
    if (!value) return fallback;
    return JSON.parse(value);
  } catch (error) {
    console.error(`Error reading ${key} from LocalStorage:`, error);
    return fallback;
  }
};

const writeJSON = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.error(`Error saving ${key} to LocalStorage:`, error);
    return false;
  }
};

const getUserName = (user) => {
  return (
    user.name ||
    user.fullName ||
    user.username ||
    [user.firstName, user.lastName].filter(Boolean).join(" ") ||
    user.email ||
    "Unnamed User"
  );
};

const getUserEmail = (user) => {
  return user.email || user.emailAddress || user.mail || "No email";
};

const getUserDate = (user) => {
  return (
    user.createdAt ||
    user.registeredAt ||
    user.joinedAt ||
    user.date ||
    user.registrationDate ||
    ""
  );
};

const getUserStatus = (user) => {
  const rawStatus = String(
    user.status || user.accountStatus || "",
  ).toLowerCase();

  if (rawStatus.includes("pending") || rawStatus.includes("waiting")) {
    return "Pending";
  }

  if (
    rawStatus.includes("inactive") ||
    rawStatus.includes("disabled") ||
    user.isActive === false ||
    user.active === false
  ) {
    return "Inactive";
  }

  return "Active";
};

const createId = () => {
  return `user_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
};

// Generate a permanent ID for each student or teacher.
const createRoleId = (role) => {
  const prefix = role === "Student" ? "STU" : "TCH";

  return `${prefix}-${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 6)
    .toUpperCase()}`;
};

const formatDate = (date) => {
  if (!date) return "—";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return String(date);

  return parsedDate.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

const getInitials = (name) => {
  return String(name)
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
};

const getUserId = (user, index, sourceKey) => {
  return String(
    user.id ||
      user._id ||
      user.userId ||
      user.studentId ||
      user.teacherId ||
      user.adminId ||
      (sourceKey === STORAGE_KEYS.admin
        ? user.email || "main_admin"
        : `${sourceKey}_${index}`),
  );
};

const normalizeUser = (user, role, sourceKey, index) => {
  const id = getUserId(user, index, sourceKey);

  return {
    ...user,
    _localId: id,
    _sourceKey: sourceKey,
    name: getUserName(user),
    email: getUserEmail(user),
    role,
    status: getUserStatus(user),
    joined: getUserDate(user),
  };
};

const getAllUsersFromStorage = () => {
  const students = readJSON(STORAGE_KEYS.students, []);
  const teachers = readJSON(STORAGE_KEYS.teachers, []);
  const admins = readJSON(STORAGE_KEYS.admins, []);
  const singleAdmin = readJSON(STORAGE_KEYS.admin, null);

  const studentList = Array.isArray(students) ? students : [];
  const teacherList = Array.isArray(teachers) ? teachers : [];
  const adminList = Array.isArray(admins) ? admins : [];

  // Assign permanent IDs to existing students.
  const updatedStudents = studentList.map((student) => {
    if (student.studentId) return student;

    return {
      ...student,
      studentId: createRoleId("Student"),
    };
  });

  // Assign permanent IDs to existing teachers.
  const updatedTeachers = teacherList.map((teacher) => {
    if (teacher.teacherId) return teacher;

    return {
      ...teacher,
      teacherId: createRoleId("Teacher"),
    };
  });

  // Persist generated IDs.
  if (
    updatedStudents.some(
      (student, index) => student.studentId !== studentList[index]?.studentId,
    )
  ) {
    writeJSON(STORAGE_KEYS.students, updatedStudents);
  }

  if (
    updatedTeachers.some(
      (teacher, index) => teacher.teacherId !== teacherList[index]?.teacherId,
    )
  ) {
    writeJSON(STORAGE_KEYS.teachers, updatedTeachers);
  }

  const users = [
    ...updatedStudents.map((user, index) =>
      normalizeUser(user, "Student", STORAGE_KEYS.students, index),
    ),
    ...updatedTeachers.map((user, index) =>
      normalizeUser(user, "Teacher", STORAGE_KEYS.teachers, index),
    ),
    ...adminList.map((user, index) =>
      normalizeUser(user, "Admin", STORAGE_KEYS.admins, index),
    ),
  ];

  if (
    singleAdmin &&
    typeof singleAdmin === "object" &&
    !Array.isArray(singleAdmin)
  ) {
    const singleAdminId = getUserId(singleAdmin, 0, STORAGE_KEYS.admin);

    const alreadyExists = users.some(
      (user) =>
        user._localId === singleAdminId ||
        (singleAdmin.email &&
          user.email.toLowerCase() === String(singleAdmin.email).toLowerCase()),
    );

    if (!alreadyExists) {
      users.push(normalizeUser(singleAdmin, "Admin", STORAGE_KEYS.admin, 0));
    }
  }

  return users;
};

const AllUsers = () => {
  const navigate = useNavigate();
  const session = readJSON("smartEducationSession", {});

  const isPrimaryAdmin =
    session.isAuthenticated === true &&
    session.role?.toLowerCase() === "admin" &&
    session.email?.trim().toLowerCase() ===
      ADMIN_ACCOUNT.email.trim().toLowerCase();

  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const [modal, setModal] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    role: "Student",
    status: "Active",
  });

  const itemsPerPage = 8;

  const loadUsers = () => {
    setUsers(getAllUsersFromStorage());
  };

  useEffect(() => {
    loadUsers();

    const handleStorageChange = (event) => {
      if (!event.key || Object.values(STORAGE_KEYS).includes(event.key)) {
        loadUsers();
      }
    };

    window.addEventListener("storage", handleStorageChange);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
    };
  }, []);

  const stats = useMemo(() => {
    return {
      total: users.length,
      active: users.filter((user) => user.status === "Active").length,
      inactive: users.filter((user) => user.status === "Inactive").length,
      pending: users.filter((user) => user.status === "Pending").length,
    };
  }, [users]);

  const filteredUsers = useMemo(() => {
    const query = search.trim().toLowerCase();

    return users.filter((user) => {
      const matchesSearch =
        !query ||
        user.name.toLowerCase().includes(query) ||
        user.email.toLowerCase().includes(query) ||
        String(user.studentId || user.teacherId || "")
          .toLowerCase()
          .includes(query);

      const matchesRole = roleFilter === "All" || user.role === roleFilter;

      const matchesStatus =
        statusFilter === "All" || user.status === statusFilter;

      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [users, search, roleFilter, statusFilter]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredUsers.length / itemsPerPage),
  );

  const paginatedUsers = filteredUsers.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage,
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [search, roleFilter, statusFilter]);

  const getStorageCollection = (key) => {
    const value = readJSON(key, []);
    return Array.isArray(value) ? value : [];
  };

  // Update user and move between role collections when role changes.
  const updateUserInStorage = (user, updates) => {
    const oldKey = user._sourceKey;

    const newKey = {
      Student: STORAGE_KEYS.students,
      Teacher: STORAGE_KEYS.teachers,
      Admin: STORAGE_KEYS.admins,
    }[updates.role];

    if (!newKey) return false;

    let originalUser = null;

    if (oldKey === STORAGE_KEYS.admin) {
      originalUser = readJSON(oldKey, null);

      if (
        !originalUser ||
        typeof originalUser !== "object" ||
        Array.isArray(originalUser)
      ) {
        return false;
      }
    } else {
      const oldCollection = getStorageCollection(oldKey);

      originalUser = oldCollection.find(
        (item, index) => getUserId(item, index, oldKey) === user._localId,
      );

      if (!originalUser) return false;
    }

    const updatedUser = {
      ...originalUser,
      ...updates,
      role: updates.role,
      updatedAt: new Date().toISOString(),
    };

    // Preserve role-specific ID when role stays the same.
    if (updates.role === "Student") {
      updatedUser.studentId = originalUser.studentId || createRoleId("Student");
      delete updatedUser.teacherId;
    } else if (updates.role === "Teacher") {
      updatedUser.teacherId = originalUser.teacherId || createRoleId("Teacher");
      delete updatedUser.studentId;
    } else {
      delete updatedUser.studentId;
      delete updatedUser.teacherId;
    }

    // Same role: update the existing record.
    if (oldKey === newKey) {
      const collection = getStorageCollection(oldKey);

      const updatedCollection = collection.map((item, index) =>
        getUserId(item, index, oldKey) === user._localId ? updatedUser : item,
      );

      return writeJSON(oldKey, updatedCollection);
    }

    const destination = getStorageCollection(newKey);

    const duplicate = destination.some(
      (item) =>
        String(item.email || "").toLowerCase() ===
        updatedUser.email.toLowerCase(),
    );

    if (duplicate) {
      alert("This email already exists in the destination role.");
      return false;
    }

    // Save to the new role collection first.
    const saved = writeJSON(newKey, [...destination, updatedUser]);

    if (!saved) return false;

    // Remove from the old role collection.
    if (oldKey === STORAGE_KEYS.admin) {
      try {
        localStorage.removeItem(oldKey);
      } catch (error) {
        console.error("Could not remove old admin record:", error);
        writeJSON(newKey, destination);
        return false;
      }
    } else {
      const oldCollection = getStorageCollection(oldKey);

      const remainingUsers = oldCollection.filter(
        (item, index) => getUserId(item, index, oldKey) !== user._localId,
      );

      const removed = writeJSON(oldKey, remainingUsers);

      if (!removed) {
        // Roll back the destination collection if removal fails.
        writeJSON(newKey, destination);
        return false;
      }
    }

    return true;
  };

  const removeUserFromStorage = (user) => {
    const key = user._sourceKey;

    if (key === STORAGE_KEYS.admin) {
      const admin = readJSON(key, null);

      if (!admin || typeof admin !== "object" || Array.isArray(admin)) {
        return false;
      }

      const adminId = getUserId(admin, 0, key);

      if (adminId !== user._localId) return false;

      try {
        localStorage.removeItem(key);
        return true;
      } catch (error) {
        console.error("Could not delete admin:", error);
        return false;
      }
    }

    const collection = getStorageCollection(key);

    const updatedCollection = collection.filter(
      (item, index) => getUserId(item, index, key) !== user._localId,
    );

    return writeJSON(key, updatedCollection);
  };

  const handleFormChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSaveUser = (event) => {
    event.preventDefault();

    const name = formData.name.trim();
    const email = formData.email.trim().toLowerCase();

    if (!name || !email) {
      alert("Please enter the user's name and email.");
      return;
    }

    const duplicateEmail = users.some(
      (user) =>
        user.email.toLowerCase() === email &&
        user._localId !== selectedUser?._localId,
    );

    if (duplicateEmail) {
      alert("A user with this email already exists.");
      return;
    }

    const updates = {
      name: isPrimaryAdmin ? name : selectedUser?.name,
      fullName: isPrimaryAdmin ? name : selectedUser?.fullName,
      address: isPrimaryAdmin ? formData.address : selectedUser?.address,
      email,
      role: isPrimaryAdmin ? formData.role : selectedUser?.role,
      status: isPrimaryAdmin ? formData.status : selectedUser?.status,
      isActive: isPrimaryAdmin
        ? formData.status === "Active"
        : selectedUser?.isActive,
    };

    if (modal === "edit" && selectedUser) {
      const success = updateUserInStorage(selectedUser, updates);

      if (!success) {
        alert("Could not update this user in LocalStorage.");
        return;
      }
    } else {
      const roleKey = {
        Student: STORAGE_KEYS.students,
        Teacher: STORAGE_KEYS.teachers,
        Admin: STORAGE_KEYS.admins,
      }[formData.role];

      const newUser = {
        id: createId(),
        name,
        fullName: name,
        email,
        role: formData.role,

        ...(formData.role === "Student" && {
          studentId: createRoleId("Student"),
        }),

        ...(formData.role === "Teacher" && {
          teacherId: createRoleId("Teacher"),
        }),

        status: formData.status,
        isActive: formData.status === "Active",
        createdAt: new Date().toISOString(),
      };

      const collection = getStorageCollection(roleKey);

      const success = writeJSON(roleKey, [...collection, newUser]);

      if (!success) {
        alert("Could not save this user in LocalStorage.");
        return;
      }
    }

    loadUsers();
    setModal(null);
    setSelectedUser(null);
  };

  const handleDeleteUser = (user) => {
    if (!isPrimaryAdmin) {
      alert("Only the primary admin can delete users.");
      return;
    }

    // Protect the primary admin account
    if (
      user._sourceKey === STORAGE_KEYS.admin ||
      user.email.trim().toLowerCase() ===
        ADMIN_ACCOUNT.email.trim().toLowerCase()
    ) {
      alert("The primary admin account cannot be deleted.");
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to delete ${user.name}?`,
    );

    if (!confirmed) return;

    const success = removeUserFromStorage(user);

    if (!success) {
      alert("Could not delete this user.");
      return;
    }

    loadUsers();
  };

  const handleViewUser = (user) => {
    setSelectedUser(user);
    setModal("view");
  };

  const getRoleStyle = (role) => {
    if (role === "Student") {
      return "bg-[#E7F1F8] text-[#2d526f]";
    }

    if (role === "Teacher") {
      return "bg-[#F2EAE1] text-[#A68868]";
    }

    return "bg-[#E9EEF3] text-[#263F52]";
  };

  const getStatusStyle = (status) => {
    if (status === "Active") {
      return "bg-emerald-50 text-emerald-700";
    }

    if (status === "Pending") {
      return "bg-amber-50 text-amber-700";
    }

    return "bg-rose-50 text-rose-700";
  };

  const StatCard = ({ title, value, icon: Icon, subtitle }) => (
    <div className="rounded-2xl border border-[#c4d8e7]/70 bg-white/90 p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-[#5f839b]">{title}</p>
          <h3 className="mt-2 text-2xl font-bold text-[#263F52]">
            {value.toLocaleString()}
          </h3>
          <p className="mt-1 text-xs text-[#8295A3]">{subtitle}</p>
        </div>

        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#c4d8e7]/50 text-[#2d526f]">
          <Icon className="text-xl" />
        </div>
      </div>
    </div>
  );

  return (
    <AdminLayout>
      <div className="min-h-screen space-y-6 text-[#263F52]">
        {/* Page Heading */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-[#263F52] sm:text-3xl">
              All Users
            </h1>
            <p className="mt-1 text-sm text-[#5f839b]">
              Manage and monitor all platform users
            </p>
          </div>

          <span className="inline-flex w-fit items-center gap-2 rounded-full bg-[#c4d8e7]/60 px-4 py-2 text-xs font-semibold text-[#2d526f]">
            <FaUsers />
            User Management
          </span>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Users"
            value={stats.total}
            icon={FaUsers}
            subtitle="All registered accounts"
          />

          <StatCard
            title="Active Users"
            value={stats.active}
            icon={FaUserGraduate}
            subtitle="Currently active accounts"
          />

          <StatCard
            title="Inactive Users"
            value={stats.inactive}
            icon={FaChalkboardTeacher}
            subtitle="Inactive accounts"
          />

          <StatCard
            title="Pending Users"
            value={stats.pending}
            icon={FaUserShield}
            subtitle="Accounts awaiting review"
          />
        </div>

        {/* User Directory */}
        <section className="overflow-hidden rounded-2xl border border-[#c4d8e7]/70 bg-white/95 shadow-sm">
          <div className="flex flex-col justify-between gap-3 border-b border-[#c4d8e7]/60 p-5 sm:flex-row sm:items-center">
            <div>
              <h2 className="flex items-center gap-2 text-lg font-bold text-[#263F52]">
                <FaUsers className="text-[#5f839b]" />
                User Directory
              </h2>
              <p className="mt-1 text-xs text-[#8295A3]">
                View and manage all registered platform accounts
              </p>
            </div>

            <button
              type="button"
              onClick={() => navigate("/pages/admin/create")}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#5f839b] px-4 py-2 text-sm font-bold text-white transition hover:bg-[#2d526f]"
            >
              <FaPlus className="text-[10px]" />
              Add User
            </button>
          </div>

          {/* Search and Filters */}
          <div className="space-y-4 p-5">
            <div className="flex flex-col gap-3 lg:flex-row">
              <div className="relative flex-1">
                <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-[#5f839b]" />

                <input
                  type="text"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search users by name or email..."
                  className="w-full rounded-xl border border-[#c4d8e7] bg-[#F8FBFD] py-3 pl-11 pr-4 text-sm text-[#263F52] outline-none transition placeholder:text-[#9AAAB5] focus:border-[#5f839b] focus:ring-2 focus:ring-[#c4d8e7]/50"
                />
              </div>

              <div className="flex items-center gap-2">
                <FaFilter className="text-[#5f839b]" />

                <select
                  value={statusFilter}
                  onChange={(event) => setStatusFilter(event.target.value)}
                  className="min-w-[145px] rounded-xl border border-[#c4d8e7] bg-[#F8FBFD] px-3 py-3 text-sm text-[#263F52] outline-none focus:border-[#5f839b]"
                >
                  <option value="All">All Statuses</option>
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                  <option value="Pending">Pending</option>
                </select>
              </div>
            </div>

            {/* Role Filters */}
            <div className="flex flex-wrap items-center gap-2">
              {[
                { label: "All Users", value: "All", icon: FaUsers },
                { label: "Students", value: "Student", icon: FaUserGraduate },
                {
                  label: "Teachers",
                  value: "Teacher",
                  icon: FaChalkboardTeacher,
                },
                { label: "Admins", value: "Admin", icon: FaUserShield },
              ].map((item) => {
                const Icon = item.icon;
                const active = roleFilter === item.value;

                return (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => setRoleFilter(item.value)}
                    className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition ${
                      active
                        ? "bg-[#5f839b] text-white shadow-sm"
                        : "border border-[#c4d8e7] bg-[#F8FBFD] text-[#2d526f] hover:bg-[#c4d8e7]/40"
                    }`}
                  >
                    <Icon />
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto px-5 pb-2">
            <table className="w-full min-w-[950px] border-collapse text-left">
              <thead>
                <tr className="bg-[#EDF4F8] text-xs font-semibold text-[#2d526f]">
                  <th className="rounded-l-xl px-4 py-4">User</th>
                  <th className="px-4 py-4">User ID</th>
                  <th className="px-4 py-4">Role</th>
                  <th className="px-4 py-4">Email</th>
                  <th className="px-4 py-4">Joined</th>
                  <th className="px-4 py-4">Status</th>
                  <th className="rounded-r-xl px-4 py-4 text-center">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody>
                {paginatedUsers.map((user) => (
                  <tr
                    key={`${user._sourceKey}_${user._localId}`}
                    className="border-b border-[#E9F0F4] transition hover:bg-[#F8FBFD]"
                  >
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#c4d8e7] text-xs font-bold text-[#2d526f]">
                          {getInitials(user.name)}
                        </div>

                        <span className="whitespace-nowrap text-sm font-semibold text-[#263F52]">
                          {user.name}
                        </span>
                      </div>
                    </td>

                    <td className="px-4 py-4">
                      <span className="rounded-lg bg-[#EDF4F8] px-3 py-2 text-xs font-semibold text-[#2d526f]">
                        {user.role === "Student"
                          ? user.studentId || "—"
                          : user.role === "Teacher"
                            ? user.teacherId || "—"
                            : "—"}
                      </span>
                    </td>

                    <td className="px-4 py-4">
                      <span
                        className={`rounded-full px-3 py-1.5 text-xs font-semibold ${getRoleStyle(
                          user.role,
                        )}`}
                      >
                        {user.role}
                      </span>
                    </td>

                    <td className="px-4 py-4 text-sm text-[#5f839b]">
                      {user.email}
                    </td>

                    <td className="whitespace-nowrap px-4 py-4 text-sm text-[#718694]">
                      {formatDate(user.joined)}
                    </td>

                    <td className="px-4 py-4">
                      <span
                        className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ${getStatusStyle(
                          user.status,
                        )}`}
                      >
                        <span className="h-1.5 w-1.5 rounded-full bg-current" />
                        {user.status}
                      </span>
                    </td>

                    <td className="px-4 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          type="button"
                          title="View user"
                          onClick={() => handleViewUser(user)}
                          className="rounded-lg bg-[#EDF4F8] p-2.5 text-[#2d526f] transition hover:bg-[#c4d8e7]"
                        >
                          <FaEye />
                        </button>

                        <button
                          type="button"
                          title={
                            isPrimaryAdmin
                              ? "Edit user"
                              : "Edit user information"
                          }
                          onClick={() =>
                            navigate("/pages/admin/create", {
                              state: { user },
                            })
                          }
                          className="rounded-lg bg-[#EDF4F8] p-2.5 text-[#5f839b] transition hover:bg-[#c4d8e7]"
                        >
                          <FaEdit />
                        </button>

                        {isPrimaryAdmin && (
                          <button
                            type="button"
                            title="Delete user"
                            onClick={() => handleDeleteUser(user)}
                            className="rounded-lg bg-rose-50 p-2.5 text-rose-600 transition hover:bg-rose-100"
                          >
                            <FaTrash />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}

                {paginatedUsers.length === 0 && (
                  <tr>
                    <td colSpan="7" className="px-4 py-16 text-center">
                      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#EDF4F8] text-2xl text-[#5f839b]">
                        <FaUsers />
                      </div>

                      <h3 className="mt-4 text-sm font-bold text-[#263F52]">
                        No users found
                      </h3>

                      <p className="mt-1 text-xs text-[#8295A3]">
                        Try changing your search or filter options.
                      </p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex flex-col justify-between gap-3 border-t border-[#c4d8e7]/60 px-5 py-4 sm:flex-row sm:items-center">
            <p className="text-xs text-[#718694]">
              Showing{" "}
              {filteredUsers.length === 0
                ? 0
                : (currentPage - 1) * itemsPerPage + 1}
              {"–"}
              {Math.min(
                currentPage * itemsPerPage,
                filteredUsers.length,
              )} of {filteredUsers.length} users
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((page) => page - 1)}
                className="rounded-lg border border-[#c4d8e7] p-2 text-[#2d526f] transition hover:bg-[#EDF4F8] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <FaChevronLeft />
              </button>

              <span className="rounded-lg bg-[#5f839b] px-4 py-2 text-xs font-semibold text-white">
                {currentPage}
              </span>

              <span className="text-xs text-[#8295A3]">of {totalPages}</span>

              <button
                type="button"
                disabled={currentPage >= totalPages}
                onClick={() => setCurrentPage((page) => page + 1)}
                className="rounded-lg border border-[#c4d8e7] p-2 text-[#2d526f] transition hover:bg-[#EDF4F8] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <FaChevronRight />
              </button>
            </div>
          </div>
        </section>

        {/* Add / Edit Modal */}
        {(modal === "add" || modal === "edit") && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#263F52]/50 p-4 backdrop-blur-sm">
            <div className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl">
              <div className="flex items-center justify-between border-b border-[#c4d8e7]/60 px-6 py-5">
                <div>
                  <h2 className="text-lg font-bold text-[#263F52]">
                    {modal === "add" ? "Add New User" : "Edit User"}
                  </h2>

                  <p className="mt-1 text-xs text-[#8295A3]">
                    Enter the account information below
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setModal(null)}
                  className="rounded-lg bg-[#EDF4F8] p-2 text-[#2d526f] hover:bg-[#c4d8e7]"
                >
                  <FaTimes />
                </button>
              </div>

              <form onSubmit={handleSaveUser} className="space-y-4 p-6">
                <div>
                  <label className="mb-2 block text-xs font-semibold text-[#263F52]">
                    Full Name
                  </label>

                  <div className="relative">
                    <FaUser className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8295A3]" />

                    <input
                      name="name"
                      value={formData.name}
                      onChange={handleFormChange}
                      required
                      placeholder="Enter full name"
                      className="w-full rounded-xl border border-[#c4d8e7] py-3 pl-10 pr-4 text-sm outline-none focus:border-[#5f839b]"
                      disabled={modal === "edit" && !isPrimaryAdmin}
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-semibold text-[#263F52]">
                    Email Address
                  </label>

                  <div className="relative">
                    <FaEnvelope className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8295A3]" />

                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleFormChange}
                      required
                      placeholder="Enter email address"
                      className="w-full rounded-xl border border-[#c4d8e7] py-3 pl-10 pr-4 text-sm outline-none focus:border-[#5f839b]"
                      disabled={modal === "edit" && !isPrimaryAdmin}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-xs font-semibold text-[#263F52]">
                      Role
                    </label>

                    <select
                      name="role"
                      value={formData.role}
                      onChange={handleFormChange}
                      disabled={modal === "edit" && !isPrimaryAdmin}
                      className="w-full rounded-xl border border-[#c4d8e7] bg-white px-3 py-3 text-sm outline-none focus:border-[#5f839b] disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
                    >
                      <option value="Student">Student</option>
                      <option value="Teacher">Teacher</option>
                      <option value="Admin">Admin</option>
                    </select>
                  </div>

                  <div>
                    <label className="mb-2 block text-xs font-semibold text-[#263F52]">
                      Status
                    </label>

                    <select
                      name="status"
                      value={formData.status}
                      onChange={handleFormChange}
                      disabled={modal === "edit" && !isPrimaryAdmin}
                      className="w-full rounded-xl border border-[#c4d8e7] bg-white px-3 py-3 text-sm outline-none focus:border-[#5f839b] disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
                    >
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                      <option value="Pending">Pending</option>
                    </select>
                  </div>
                </div>

                <div className="flex justify-end gap-3 border-t border-[#c4d8e7]/60 pt-5">
                  <button
                    type="button"
                    onClick={() => setModal(null)}
                    className="rounded-xl border border-[#c4d8e7] px-5 py-3 text-sm font-semibold text-[#2d526f] hover:bg-[#EDF4F8]"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="rounded-xl bg-[#5f839b] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#2d526f]"
                  >
                    {modal === "add" ? "Save User" : "Update User"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* View User Modal */}
        {modal === "view" && selectedUser && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#263F52]/50 p-4 backdrop-blur-sm">
            <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl">
              <div className="flex items-center justify-between border-b border-[#c4d8e7]/60 p-5">
                <h2 className="text-lg font-bold text-[#263F52]">
                  User Details
                </h2>

                <button
                  type="button"
                  onClick={() => setModal(null)}
                  className="rounded-lg bg-[#EDF4F8] p-2 text-[#2d526f]"
                >
                  <FaTimes />
                </button>
              </div>

              <div className="p-6">
                <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#c4d8e7] text-xl font-bold text-[#2d526f]">
                  {getInitials(selectedUser.name)}
                </div>

                <h3 className="mt-3 text-center text-lg font-bold text-[#263F52]">
                  {selectedUser.name}
                </h3>

                <p className="text-center text-sm text-[#5f839b]">
                  {selectedUser.email}
                </p>

                <div className="mt-6 space-y-4 rounded-xl bg-[#F6F9FB] p-4">
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <span className="text-[#8295A3]">Role</span>
                    <span className="font-semibold text-[#263F52]">
                      {selectedUser.role}
                    </span>
                  </div>

                  {(selectedUser.role === "Student" ||
                    selectedUser.role === "Teacher") && (
                    <div className="flex items-center justify-between gap-3 text-sm">
                      <span className="text-[#8295A3]">
                        {selectedUser.role === "Student"
                          ? "Student ID"
                          : "Teacher ID"}
                      </span>
                      <span className="font-semibold text-[#2d526f]">
                        {selectedUser.role === "Student"
                          ? selectedUser.studentId || "—"
                          : selectedUser.teacherId || "—"}
                      </span>
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-3 text-sm">
                    <span className="text-[#8295A3]">Status</span>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(
                        selectedUser.status,
                      )}`}
                    >
                      {selectedUser.status}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-3 text-sm">
                    <span className="flex items-center gap-2 text-[#8295A3]">
                      <FaCalendarAlt />
                      Joined
                    </span>
                    <span className="font-semibold text-[#263F52]">
                      {formatDate(selectedUser.joined)}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setModal(null)}
                  className="mt-5 w-full rounded-xl bg-[#5f839b] py-3 text-sm font-semibold text-white hover:bg-[#2d526f]"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default AllUsers;
