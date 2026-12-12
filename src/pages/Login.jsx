import { useNavigate } from "react-router-dom";
import React, { useState, useEffect } from "react";
import {
  FaUser,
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
import { FcGoogle } from "react-icons/fc";
import school from "../assets/login-images/school-bg.png";
import logo from "/logo-images/logo.png";
import { ADMIN_ACCOUNT } from "../config/adminConfig";

const STORAGE_KEY = "smartEducationLogin";
const USERS_STORAGE_KEY = "smartEducationStudents";

const getSavedData = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : {};
  } catch {
    return {};
  }
};

// Get registered student accounts
const getRegisteredUsers = () => {
  try {
    const savedUsers = localStorage.getItem(USERS_STORAGE_KEY);
    if (!savedUsers) return [];

    const parsedUsers = JSON.parse(savedUsers);

    if (Array.isArray(parsedUsers)) return parsedUsers;

    if (parsedUsers && typeof parsedUsers === "object") {
      return [parsedUsers];
    }

    return [];
  } catch (err) {
    console.error("Users storage error:", err);
    return [];
  }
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

  // Save preferences in LocalStorage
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

  // Login Handler - Automatic Role Detection
  const handleSubmit = (e) => {
    e.preventDefault();

    if (!email.trim() || !password) {
      setError("Please fill in all fields.");
      return;
    }

    setError("");
    setIsLoading(true);

    setTimeout(() => {
      let authenticatedUser = null;

      const enteredEmail = email.trim().toLowerCase();

      // Automatically Detect Admin
      if (enteredEmail === ADMIN_ACCOUNT.email.toLowerCase()) {
        if (password === ADMIN_ACCOUNT.password) {
          authenticatedUser = {
            name: ADMIN_ACCOUNT.fullName,
            email: ADMIN_ACCOUNT.email,
            role: "admin",
          };
        }
      } else {
        // Student Login
        const registeredUsers = getRegisteredUsers();

        const student = registeredUsers.find((user) => {
          return (
            user.email?.toLowerCase() === enteredEmail &&
            user.password === password &&
            (!user.role || user.role === "student")
          );
        });

        if (student) {
          authenticatedUser = {
            name:
              student.fullname || student.fullName || student.name || "Student",
            email: student.email,
            role: "student",
          };
        }
      }

      setIsLoading(false);

      // Login successful
      if (authenticatedUser) {
        try {
          const session = {
            ...authenticatedUser,
            isAuthenticated: true,
            loginTime: new Date().toISOString(),
          };

          localStorage.setItem(
            "smartEducationSession",
            JSON.stringify(session),
          );

          localStorage.setItem("isLoggedIn", "true");

          window.dispatchEvent(new Event("authChange"));

          alert(`Login Successful! Welcome ${authenticatedUser.name}.`);

          if (authenticatedUser.role === "admin") {
            navigate("/pages/admin/dashboard");
          } else {
            navigate("/pages/dashboard");
          }
        } catch (err) {
          console.error("Session storage error:", err);
          setError("Unable to save your login session. Please try again.");
        }
      } else {
        if (enteredEmail === ADMIN_ACCOUNT.email.toLowerCase()) {
          setError("Invalid admin email or password.");
        } else {
          setError(
            "Invalid email or password. Please check your registered account.",
          );
        }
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
      <main className="relative z-10 grid w-full max-w-[1070px] grid-cols-1 overflow-hidden rounded-[26px] border border-white/90 bg-white shadow-[0_18px_55px_rgba(7,23,57,0.12)] lg:min-h-[650px] lg:grid-cols-2">
        {/* LEFT SIDE */}
        <section
          className="relative flex min-h-[540px] flex-col overflow-hidden px-6 py-7 sm:px-10 sm:py-8 lg:min-h-[650px] lg:px-10 xl:px-12"
          style={{
            backgroundImage: `linear-gradient(180deg, rgba(238,244,246,0.93) 0%, rgba(238,244,246,0.84) 48%, rgba(238,244,246,0.08) 100%), url(${school})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            backgroundRepeat: "no-repeat",
          }}
        >
          {/* Decorative Shapes */}
          <div className="pointer-events-none absolute -right-24 -top-32 h-[330px] w-[330px] rounded-full border-[60px] border-[#C9D9E1]/35" />
          <div className="pointer-events-none absolute -right-10 -top-20 h-[230px] w-[230px] rounded-full border-[32px] border-white/35" />

          {/* Logo */}
          <div className="relative z-10 flex items-center gap-2.5">
            <img
              src={logo}
              alt="EduSphere Logo"
              className="h-[58px] w-[58px] object-contain sm:h-[68px] sm:w-[68px]"
            />

            <div>
              <h1 className="font-serif text-[23px] font-bold tracking-tight text-[#071739] sm:text-[26px]">
                Edu<span className="text-[#A68868]">Sphere</span>
              </h1>
              <p className="mt-0.5 text-[11px] font-medium tracking-wide text-[#667784] sm:text-[12px]">
                Learn · Grow · Achieve
              </p>
            </div>
          </div>

          {/* Welcome Content */}
          <div className="relative z-10 mt-9 sm:mt-11">
            <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/80 bg-white/65 px-3.5 py-1.5 text-[11px] font-bold text-[#486382] shadow-sm backdrop-blur-md">
              <FaSignInAlt className="text-[15px] text-[#A68868]" />
              Welcome Back!
            </span>

            <h2 className="font-serif text-[38px] font-bold leading-[1.1] tracking-tight text-[#071739] sm:text-[46px]">
              Welcome
              <br />
              <span className="text-[#486382]">Back!</span>
            </h2>

            <p className="mt-4 max-w-[390px] text-[14px] font-medium leading-[1.75] text-[#405568] sm:text-[15px]">
              Continue your learning journey with EduSphere. Your future is
              brighter with us.
            </p>
          </div>

          {/* Benefits */}
          <div className="relative z-10 mt-6 flex flex-col gap-2.5 sm:mt-7">
            <div className="flex items-center gap-3.5">
              <div className="flex h-[39px] w-[39px] items-center justify-center rounded-full border border-[#D5E0E5] bg-white/90 text-[#345A70] shadow-sm">
                <FaBookOpen size={17} />
              </div>
              <span className="text-[13px] font-semibold text-[#405568] sm:text-[14px]">
                Access quality courses
              </span>
            </div>

            <div className="flex items-center gap-3.5">
              <div className="flex h-[39px] w-[39px] items-center justify-center rounded-full border border-[#D5E0E5] bg-white/90 text-[#345A70] shadow-sm">
                <FaChartLine size={17} />
              </div>
              <span className="text-[13px] font-semibold text-[#405568] sm:text-[14px]">
                Track your progress
              </span>
            </div>

            <div className="flex items-center gap-3.5">
              <div className="flex h-[39px] w-[39px] items-center justify-center rounded-full border border-[#D5E0E5] bg-white/90 text-[#A68868] shadow-sm">
                <FaTrophy size={17} />
              </div>
              <span className="text-[13px] font-semibold text-[#405568] sm:text-[14px]">
                Achieve your goals
              </span>
            </div>
          </div>

          {/* Back Home */}
          <div className="relative z-10 mt-auto pt-6">
            <button
              type="button"
              onClick={() => navigate("/")}
              className="inline-flex items-center gap-2 rounded-full border border-white/90 bg-white/75 px-4 py-2 text-[11px] font-bold text-[#344F65] shadow-sm backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:bg-white"
            >
              Back to Home
              <FaArrowRight className="text-[11px]" />
            </button>
          </div>
        </section>

        {/* RIGHT SIDE - LOGIN */}
        <section className="flex items-center justify-center bg-[#FFFEFC] px-5 py-7 sm:px-8 lg:px-9 xl:px-12">
          <div className="w-full max-w-[440px]">
            {/* Login / Sign Up Tabs */}
            <div className="mb-7 flex rounded-full bg-[#F5F4F0] p-1.5">
              <div className="flex flex-1 items-center justify-center gap-2.5 rounded-full bg-[#DCE8EC] px-3 py-2.5 text-[13px] font-bold text-[#071739] shadow-sm">
                <FaSignInAlt className="text-[14px]" />
                Login
              </div>

              <button
                type="button"
                onClick={() => navigate("/pages/signup")}
                className="flex flex-1 items-center justify-center gap-2.5 rounded-full px-3 py-2.5 text-[13px] font-semibold text-[#737D85] transition-all hover:bg-white/70 hover:text-[#071739]"
              >
                <FaUserPlus className="text-[14px]" />
                Sign Up
              </button>
            </div>

            {/* Login Heading */}
            <div className="mb-5">
              <h2 className="font-serif text-[26px] font-bold tracking-tight text-[#071739] sm:text-[29px]">
                Login to Your Account
              </h2>

              <p className="mt-1.5 text-[12px] font-medium text-[#78838B] sm:text-[13px]">
                Enter your credentials to access your account
              </p>
            </div>

            {/* Error Message */}
            {error && (
              <div className="mb-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-center text-[11px] font-semibold text-red-600">
                {error}
              </div>
            )}

            {/* Login Form */}
            <form className="flex flex-col gap-3.5" onSubmit={handleSubmit}>
              {/* Email */}
              <div className="relative">
                <FaEnvelope className="absolute left-4 top-1/2 -translate-y-1/2 text-[15px] text-[#84909A]" />

                <input
                  type="email"
                  placeholder="Email Address"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-[49px] w-full rounded-[15px] border border-[#E2E3E0] bg-white px-4 pl-12 text-[13px] font-medium text-[#071739] outline-none transition-all placeholder:text-[#A0A6AA] focus:border-[#8099AA] focus:ring-4 focus:ring-[#DCE8EC]/60"
                />
              </div>

              {/* Password */}
              <div className="relative">
                <FaLock className="absolute left-4 top-1/2 -translate-y-1/2 text-[15px] text-[#84909A]" />

                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-[49px] w-full rounded-[15px] border border-[#E2E3E0] bg-white px-4 pl-12 pr-12 text-[13px] font-medium text-[#071739] outline-none transition-all placeholder:text-[#A0A6AA] focus:border-[#8099AA] focus:ring-4 focus:ring-[#DCE8EC]/60"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[16px] text-[#84909A] transition-colors hover:text-[#486382]"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>

              {/* Remember Me & Forgot Password */}
              <div className="flex items-center justify-between gap-2 px-1">
                <label className="flex cursor-pointer items-center gap-2 text-[11px] font-semibold text-[#526575] sm:text-[12px]">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-[15px] w-[15px] cursor-pointer accent-[#486382]"
                  />
                  Remember me
                </label>

                <button
                  type="button"
                  onClick={() => navigate("/forgot-password")}
                  className="text-[11px] font-bold text-[#A68868] transition-colors hover:text-[#806344] hover:underline sm:text-[12px]"
                >
                  Forgot password?
                </button>
              </div>

              {/* Sign In */}
              <button
                type="submit"
                disabled={isLoading}
                className="mt-1 flex h-[49px] w-full items-center justify-center gap-3 rounded-full bg-[#345A70] text-[13px] font-bold text-white shadow-[0_6px_18px_rgba(52,90,112,0.20)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#263F52] hover:shadow-lg active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isLoading ? (
                  <>
                    <FaSpinner className="animate-spin text-[15px]" />
                    Signing in...
                  </>
                ) : (
                  <>
                    Login
                    <span className="flex h-[24px] w-[24px] items-center justify-center rounded-full bg-white text-[#345A70]">
                      <FaArrowRight className="text-[11px]" />
                    </span>
                  </>
                )}
              </button>
            </form>

            {/* Divider */}
            <div className="my-5 flex items-center gap-3">
              <div className="h-px flex-1 bg-[#E4E4E0]" />
              <span className="whitespace-nowrap text-[11px] font-medium text-[#899198]">
                or continue with
              </span>
              <div className="h-px flex-1 bg-[#E4E4E0]" />
            </div>

            {/* Social Buttons */}
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                className="flex h-[43px] items-center justify-center gap-2.5 rounded-full border border-[#E5E5E1] bg-white text-[11px] font-semibold text-[#526575] transition-all hover:-translate-y-0.5 hover:bg-[#F7F8F7]"
              >
                <FcGoogle size={17} />
                Google
              </button>

              <button
                type="button"
                className="flex h-[43px] items-center justify-center gap-2.5 rounded-full border border-[#E5E5E1] bg-white text-[11px] font-semibold text-[#526575] transition-all hover:-translate-y-0.5 hover:bg-[#F7F8F7]"
              >
                <FaMicrosoft size={17} className="text-[#00A4EF]" />
                Microsoft
              </button>
            </div>

            {/* Sign Up Link */}
            <p className="mt-5 text-center text-[11px] font-medium text-[#78838B] sm:text-[12px]">
              Don’t have an account?
              <button
                type="button"
                onClick={() => navigate("/pages/signup")}
                className="ml-2 font-extrabold text-[#A68868] transition-colors hover:text-[#806344] hover:underline"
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
