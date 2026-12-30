import { useNavigate } from "react-router-dom";
import React, { useState, useEffect } from "react";
import {
  FaEnvelope,
  FaLock,
  FaEye,
  FaEyeSlash,
  FaArrowRight,
  FaMicrosoft,
  FaSpinner,
  FaBookOpen,
  FaChartLine,
  FaTrophy,
  FaSignInAlt,
  FaUserPlus,
} from "react-icons/fa";
import {
  DEFAULT_SECURITY_SETTINGS,
  SECURITY_SETTINGS_KEY,
  clearFailedAttempts,
  isTargetBlacklisted,
  logSecurityEvent,
  readSecurityData,
  recordFailedLoginAttempt,
} from "../components/admin/security/securityStorage";
import { FcGoogle } from "react-icons/fc";
import image from "../assets/login-images/login-img.jpg";
import logo from "/logo-images/logo.png";
import { ADMIN_ACCOUNT } from "../config/adminConfig";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../lib/firebase";

const STORAGE_KEY = "smartEducationLogin";

const STUDENTS_KEY = "smartEducationStudents";
const TEACHERS_KEY = "smartEducationTeachers";
const ADMINS_KEY = "smartEducationAdmins";
const SINGLE_ADMIN_KEY = "smartEducationAdmin";

const getSavedData = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : {};
  } catch {
    return {};
  }
};

const readUsers = (key) => {
  try {
    const saved = localStorage.getItem(key);
    if (!saved) return [];

    const parsed = JSON.parse(saved);

    if (Array.isArray(parsed)) return parsed;

    if (parsed && typeof parsed === "object") {
      return [parsed];
    }

    return [];
  } catch (err) {
    console.error(`Storage error (${key}):`, err);
    return [];
  }
};

const getAllRegisteredUsers = () => {
  const students = readUsers(STUDENTS_KEY).map((user) => ({
    ...user,
    role: "student",
  }));

  const teachers = readUsers(TEACHERS_KEY).map((user) => ({
    ...user,
    role: "teacher",
  }));

  const admins = readUsers(ADMINS_KEY).map((user) => ({
    ...user,
    role: "admin",
  }));

  const singleAdmin = readUsers(SINGLE_ADMIN_KEY).map((user) => ({
    ...user,
    role: "admin",
  }));

  const allUsers = [...students, ...teachers, ...admins, ...singleAdmin];

  const uniqueUsers = [];
  const seen = new Set();

  allUsers.forEach((user) => {
    const userEmail = user.email?.trim().toLowerCase();

    if (!userEmail || seen.has(userEmail)) return;

    seen.add(userEmail);
    uniqueUsers.push(user);
  });

  return uniqueUsers;
};

const getBrowserNameFromUA = (userAgent = "") => {
  if (/edg/i.test(userAgent)) return "Edge";
  if (/opr|opera/i.test(userAgent)) return "Opera";
  if (/chrome/i.test(userAgent) && !/edg/i.test(userAgent)) return "Chrome";
  if (/firefox/i.test(userAgent)) return "Firefox";
  if (/safari/i.test(userAgent) && !/chrome/i.test(userAgent)) return "Safari";

  return "Unknown Browser";
};

const getDeviceNameFromUA = (userAgent = "") => {
  if (/iphone/i.test(userAgent)) return "iPhone";
  if (/ipad/i.test(userAgent)) return "iPad";
  if (/android/i.test(userAgent)) return "Android";
  if (/windows/i.test(userAgent)) return "Windows";
  if (/macintosh|mac os/i.test(userAgent)) return "Mac";
  if (/linux/i.test(userAgent)) return "Linux";

  return "Unknown Device";
};

const Login = () => {
  const navigate = useNavigate();
  const savedData = getSavedData();

  const [email, setEmail] = useState(savedData.email || "");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(savedData.rememberMe || false);

  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [pendingAdmin2FA, setPendingAdmin2FA] = useState(null);
  const [twoFactorCode, setTwoFactorCode] = useState("");

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          email: rememberMe ? email : "",
          rememberMe,
        }),
      );
    } catch (err) {
      console.error("LocalStorage error:", err);
    }
  }, [email, rememberMe]);

  const completeUserLogin = (authenticatedUser, enteredEmail) => {
    try {
      const loginTime = new Date().toISOString();

      const sessionId = `session_${Date.now()}_${Math.random()
        .toString(36)
        .slice(2, 9)}`;

      const userAgent = navigator.userAgent;

      const session = {
        ...authenticatedUser,
        isAuthenticated: true,
        loginTime,
        sessionId,
        userAgent,
      };

      const loginEvent = {
        id: `login_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`,
        sessionId,
        name: authenticatedUser.name,
        email: authenticatedUser.email,
        role: authenticatedUser.role,
        timestamp: loginTime,
        userAgent,
        browser: getBrowserNameFromUA(userAgent),
        device: getDeviceNameFromUA(userAgent),
        ipAddress: "192.168.1.1",
        status: "Success",
        success: true,
        suspicious: false,
      };

      const loginHistory = JSON.parse(
        localStorage.getItem("smartEducationLoginHistory") || "[]",
      );

      loginHistory.unshift(loginEvent);

      localStorage.setItem(
        "smartEducationLoginHistory",
        JSON.stringify(loginHistory),
      );

      const activeSessions = JSON.parse(
        localStorage.getItem("smartEducationActiveSessions") || "[]",
      );

      activeSessions.unshift({
        sessionId,
        email: authenticatedUser.email,
        name: authenticatedUser.name,
        role: authenticatedUser.role,
        loginTime,
        userAgent,
        isActive: true,
      });

      localStorage.setItem(
        "smartEducationActiveSessions",
        JSON.stringify(activeSessions),
      );

      localStorage.setItem("smartEducationSession", JSON.stringify(session));

      clearFailedAttempts(enteredEmail);
      logSecurityEvent(
        "New Login",
        `${authenticatedUser.name} from ${getBrowserNameFromUA(userAgent)}`,
        "Success",
      );

      localStorage.setItem("isLoggedIn", "true");

      window.dispatchEvent(new Event("authChange"));
      window.dispatchEvent(new Event("smartEducationAuthChanged"));

      alert(`Login Successful! Welcome ${authenticatedUser.name}.`);

      if (authenticatedUser.role === "admin") {
        navigate("/pages/admin/dashboard");
      } else if (authenticatedUser.role === "teacher") {
        navigate("/pages/teacher/dashboard");
      } else {
        navigate("/pages/dashboard");
      }
    } catch (err) {
      console.error("Session storage error:", err);
      setError("Unable to save your login session. Please try again.");
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!email.trim() || !password) {
      setError("Please fill in all fields.");
      return;
    }

    setError("");
    setIsLoading(true);

    setTimeout(async () => {
      let authenticatedUser = null;
      const enteredEmail = email.trim().toLowerCase();

      if (isTargetBlacklisted(enteredEmail)) {
        setIsLoading(false);
        logSecurityEvent("Blocked Login Attempt", enteredEmail, "Blocked");
        setError(
          "Invalid email or password. Please check your registered account.",
        );
        return;
      }

      if (
        enteredEmail === ADMIN_ACCOUNT.email.trim().toLowerCase() &&
        password === ADMIN_ACCOUNT.password
      ) {
        authenticatedUser = {
          name: ADMIN_ACCOUNT.fullName,
          email: ADMIN_ACCOUNT.email,
          role: "admin",
        };
      } else {
        const registeredUsers = getAllRegisteredUsers();

        const matchedUser = registeredUsers.find((user) => {
          return (
            user.email?.trim().toLowerCase() === enteredEmail &&
            user.password === password
          );
        });

        if (matchedUser) {
          const userRole = (matchedUser.role || "student").toLowerCase();

          authenticatedUser = {
            ...matchedUser,
            name:
              matchedUser.fullname ||
              matchedUser.fullName ||
              matchedUser.name ||
              "User",
            email: matchedUser.email,
            role: userRole,
          };
        }
      }

      // Authenticate the default admin with Firebase Auth
      if (
        authenticatedUser &&
        authenticatedUser.role === "admin" &&
        enteredEmail === ADMIN_ACCOUNT.email.trim().toLowerCase()
      ) {
        try {
          await signInWithEmailAndPassword(
            auth,
            ADMIN_ACCOUNT.email.trim(),
            password,
          );
        } catch (err) {
          console.error("Firebase admin authentication error:", err);

          if (
            err.code === "auth/invalid-credential" ||
            err.code === "auth/user-not-found" ||
            err.code === "auth/wrong-password"
          ) {
            setError(
              "Firebase admin authentication failed. Please make sure the Firebase account uses the same email and password as your admin login.",
            );
          } else if (err.code === "auth/too-many-requests") {
            setError("Too many login attempts. Please try again later.");
          } else {
            setError(
              "Unable to connect to Firebase Authentication. Please try again.",
            );
          }

          setIsLoading(false);
          return;
        }
      }

      setIsLoading(false);

      if (authenticatedUser) {
        if (
          isTargetBlacklisted(enteredEmail) ||
          isTargetBlacklisted(authenticatedUser.name)
        ) {
          logSecurityEvent("Blocked Login Attempt", enteredEmail, "Blocked");
          setError(
            "Invalid email or password. Please check your registered account.",
          );
          return;
        }

        const secSettings = readSecurityData(
          SECURITY_SETTINGS_KEY,
          DEFAULT_SECURITY_SETTINGS,
        );

        if (authenticatedUser.role === "admin" && secSettings.twoFactorAdmin) {
          setPendingAdmin2FA({ user: authenticatedUser, enteredEmail });
          return;
        }

        completeUserLogin(authenticatedUser, enteredEmail);
      } else {
        recordFailedLoginAttempt(enteredEmail);
        setError(
          "Invalid email or password. Please check your registered account.",
        );
      }
    }, 700);
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#F3F2EE] px-4 py-8 font-sans sm:px-6 lg:px-10">
      {/* Decorative Background */}
      <div className="pointer-events-none absolute -left-40 top-[-180px] h-[520px] w-[520px] rounded-full border-[75px] border-[#DCE5E9]/70" />
      <div className="pointer-events-none absolute -right-48 bottom-[-220px] h-[620px] w-[620px] rounded-full border-[90px] border-[#E3C39D]/20" />
      <div className="pointer-events-none absolute right-[12%] top-[-230px] h-[480px] w-[480px] rounded-full bg-[#DCE8EC]/35 blur-3xl" />
      <div className="pointer-events-none absolute bottom-[-180px] left-[20%] h-[380px] w-[380px] rounded-full bg-[#E3C39D]/15 blur-3xl" />

      {/* Main Login Card */}
      <main className="relative z-10 grid w-full max-w-[1070px] grid-cols-1 overflow-hidden rounded-[26px] border border-white/40 bg-white/10 shadow-[0_18px_55px_rgba(7,23,57,0.12)] backdrop-blur-[8px] lg:min-h-[650px] lg:grid-cols-2">
        {/* LEFT SIDE */}
        <section
          className="relative flex min-h-[700px] flex-col overflow-hidden px-6 py-7 sm:px-10 sm:py-8 lg:min-h-[660px] lg:px-10 xl:px-12"
          style={{
            backgroundImage: `url(${image})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            backgroundRepeat: "no-repeat",
          }}
        >
          {/* Logo */}
          <div className="relative z-10 flex items-center gap-2.5">
            <img
              src={logo}
              alt="EduSphere Logo"
              className="h-[78px] w-[78px] scale-[0.99] object-contain sm:h-[78px] sm:w-[78px]"
            />

            <div>
              <h1 className="mt-1.5 font-serif text-[15px] font-bold tracking-tight text-[#071739] sm:text-[20px]">
                Student<span className="text-[#A68868]">Hub</span>
              </h1>
              <p className="mt-0.2 text-[10px] font-medium tracking-wide text-[#667784] sm:text-[11px]">
                Learn · Grow · Achieve
              </p>
            </div>
          </div>

          {/* Welcome Content */}
          <div className="relative z-10 mt-9 sm:mt-11">
            <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/80 bg-white/65 px-3.5 py-1.5 text-[10px] font-bold text-[#486382] shadow-sm backdrop-blur-md">
              <FaSignInAlt className="text-[13px] text-[#A68868]" />
              Welcome Back!
            </span>

            <h2 className="font-serif text-[38px] font-bold leading-[1.1] tracking-tight text-[#071739] sm:text-[35px]">
              Welcome Back!
            </h2>

            <p className="mt-4 max-w-[390px] text-[14px] font-medium leading-[1.75] text-[#486382] sm:text-[13px]">
              Continue your learning journey with EduSphere. Your future is
              brighter with us.
            </p>
          </div>

          {/* Benefits */}
          <div className="relative z-10 mt-4 flex flex-col gap-2.5 sm:mt-7">
            <div className="flex items-center gap-3.5">
              <div className="flex h-[35px] w-[35px] items-center justify-center rounded-full border border-[#D5E0E5] bg-white/90 text-[#345A70] shadow-sm">
                <FaBookOpen size={15} />
              </div>
              <span className="text-[13px] font-semibold text-[#405568] sm:text-[12px]">
                Access quality courses
              </span>
            </div>

            <div className="flex items-center gap-3.5">
              <div className="flex h-[35px] w-[35px] items-center justify-center rounded-full border border-[#D5E0E5] bg-white/90 text-[#345A70] shadow-sm">
                <FaChartLine size={15} />
              </div>
              <span className="text-[13px] font-semibold text-[#405568] sm:text-[12px]">
                Track your progress
              </span>
            </div>

            <div className="flex items-center gap-3.5">
              <div className="flex h-[35px] w-[35px] items-center justify-center rounded-full border border-[#D5E0E5] bg-white/90 text-[#A68868] shadow-sm">
                <FaTrophy size={15} />
              </div>
              <span className="text-[13px] font-semibold text-[#405568] sm:text-[12px]">
                Achieve your goals
              </span>
            </div>
          </div>

          {/* Back Home */}
          <div className="relative z-10 ml-40 mt-auto translate-y-6 pt-9">
            <button
              type="button"
              onClick={() => navigate("/")}
              className="inline-flex items-center gap-2 rounded-full border border-white/90 bg-white/45 px-2 py-1.5 text-[11px] !text-[12px] font-bold text-[#344F65] shadow-sm backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:bg-white"
            >
              Back to Home
              <FaArrowRight className="mt-1 text-[10px]" />
            </button>
          </div>
        </section>

        {/* RIGHT SIDE - LOGIN */}
        <section className="flex items-center justify-center bg-white/10 px-4 py-5 sm:px-6 lg:px-7 xl:px-9">
          <div className="w-full max-w-[410px]">
            {/* Login / Sign Up Tabs */}
            <div className="mb-5 flex rounded-full bg-white p-1">
              <div className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[#DCE8EC] px-2.5 py-2 text-[11px] font-bold text-[#071739] shadow-sm">
                <FaSignInAlt className="text-[12px]" />
                Login
              </div>

              <button
                type="button"
                onClick={() => navigate("/pages/signup")}
                className="flex flex-1 items-center justify-center gap-2 rounded-full px-2.5 py-2 text-[11px] font-semibold text-[#737D85] transition-all hover:bg-white/70 hover:text-[#071739]"
              >
                <FaUserPlus className="text-[12px]" />
                Sign Up
              </button>
            </div>

            {/* Login Heading */}
            <div className="mb-4">
              <h2 className="font-serif text-[22px] font-bold tracking-tight text-[#071739] sm:text-[24px]">
                Login to Your Account
              </h2>

              <p className="mt-1 text-[10px] font-medium text-[#78838B] sm:text-[11px]">
                Enter your credentials to access your account
              </p>
            </div>

            {/* Error Message */}
            {error && (
              <div className="mb-2 rounded-lg border border-red-200 bg-red-50 px-2.5 py-2 text-center text-[10px] font-semibold text-red-600">
                {error}
              </div>
            )}

            {/* Admin 2FA Box */}
            {pendingAdmin2FA && (
              <div className="mb-3 rounded-xl border border-[#AFCBDD] bg-[#DCE8EC]/60 p-3 text-[11px]">
                <p className="font-bold text-[#071739]">
                  Admin Two-Factor Authentication (2FA)
                </p>
                <p className="mt-0.5 text-[#486382]">
                  Enter verification code <strong>123456</strong> to complete
                  login:
                </p>
                <div className="mt-2 flex gap-2">
                  <input
                    type="text"
                    maxLength={6}
                    placeholder="123456"
                    value={twoFactorCode}
                    onChange={(e) => setTwoFactorCode(e.target.value)}
                    className="w-full rounded-lg border border-[#E2E3E0] bg-white px-3 py-1.5 text-center font-bold tracking-widest outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (twoFactorCode.trim() === "123456") {
                        completeUserLogin(
                          pendingAdmin2FA.user,
                          pendingAdmin2FA.enteredEmail,
                        );
                      } else {
                        logSecurityEvent(
                          "Failed 2FA",
                          pendingAdmin2FA.enteredEmail,
                          "Warning",
                        );
                        setError("Invalid 2FA verification code.");
                      }
                    }}
                    className="rounded-lg bg-[#345A70] px-4 py-1.5 font-bold text-white"
                  >
                    Verify
                  </button>
                </div>
              </div>
            )}

            {/* Login Form */}
            <form className="flex flex-col gap-2" onSubmit={handleSubmit}>
              {/* Email */}
              <div className="relative">
                <FaEnvelope className="absolute left-3 top-1/2 -translate-y-1/2 text-[12px] text-[#84909A]" />

                <input
                  type="email"
                  placeholder="Email Address"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-[40px] w-full rounded-[12px] border border-[#E2E3E0] bg-white px-3 pl-9 text-[11px] font-medium text-[#071739] outline-none transition-all placeholder:text-[#A0A6AA] focus:border-[#8099AA] focus:ring-2 focus:ring-[#DCE8EC]/60"
                />
              </div>

              {/* Password */}
              <div className="relative">
                <FaLock className="absolute left-3 top-1/2 -translate-y-1/2 text-[12px] text-[#84909A]" />

                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-[40px] w-full rounded-[12px] border border-[#E2E3E0] bg-white px-3 pl-9 pr-9 text-[11px] font-medium text-[#071739] outline-none transition-all placeholder:text-[#A0A6AA] focus:border-[#8099AA] focus:ring-2 focus:ring-[#DCE8EC]/60"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[13px] text-[#84909A] transition-colors hover:text-[#486382]"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>

              {/* Remember Me & Forgot Password */}
              <div className="flex items-center justify-between gap-2 px-1">
                <label className="flex cursor-pointer items-center gap-1.5 text-[9px] font-semibold text-[#526575]">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-[12px] w-[12px] cursor-pointer accent-[#486382]"
                  />
                  Remember me
                </label>

                <button
                  type="button"
                  onClick={() => navigate("/forgot-password")}
                  className="text-[9px] font-bold text-[#A68868] transition-colors hover:text-[#806344] hover:underline"
                >
                  Forgot password?
                </button>
              </div>

              {/* Sign In */}
              <button
                type="submit"
                disabled={isLoading}
                className="mt-0.5 flex h-[41px] w-full items-center justify-center gap-2 rounded-full bg-[#345A70] text-[11px] font-bold text-white shadow-[0_4px_12px_rgba(52,90,112,0.20)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#263F52] hover:shadow-lg active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isLoading ? (
                  <>
                    <FaSpinner className="animate-spin text-[12px]" />
                    Signing in...
                  </>
                ) : (
                  <>
                    Login
                    <span className="flex h-[21px] w-[21px] items-center justify-center rounded-full bg-white text-[#345A70]">
                      <FaArrowRight className="text-[9px]" />
                    </span>
                  </>
                )}
              </button>
            </form>

            {/* Divider */}
            <div className="my-3.5 flex items-center gap-2">
              <div className="h-px flex-1 bg-[#E4E4E0]" />
              <span className="whitespace-nowrap text-[9px] font-medium text-[#899198]">
                or continue with
              </span>
              <div className="h-px flex-1 bg-[#E4E4E0]" />
            </div>

            {/* Social Buttons */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                className="flex h-[36px] items-center justify-center gap-2 rounded-full border border-[#E5E5E1] bg-white text-[10px] font-semibold text-[#526575] transition-all hover:-translate-y-0.5 hover:bg-[#F7F8F7]"
              >
                <FcGoogle size={14} />
                Google
              </button>

              <button
                type="button"
                className="flex h-[36px] items-center justify-center gap-2 rounded-full border border-[#E5E5E1] bg-white text-[10px] font-semibold text-[#526575] transition-all hover:-translate-y-0.5 hover:bg-[#F7F8F7]"
              >
                <FaMicrosoft size={14} className="text-[#00A4EF]" />
                Microsoft
              </button>
            </div>

            {/* Sign Up Link */}
            <p className="mt-3.5 text-center text-[10px] font-medium text-[#78838B] sm:text-[11px]">
              Don’t have an account?
              <button
                type="button"
                onClick={() => navigate("/pages/signup")}
                className="ml-1.5 font-extrabold text-[#A68868] transition-colors hover:text-[#806344] hover:underline"
              >
                Sign Up
              </button>
            </p>
          </div>
        </section>
      </main>
    </div>
  );
};

export default Login;
