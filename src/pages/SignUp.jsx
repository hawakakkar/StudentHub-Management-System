import { useNavigate } from "react-router-dom";
import React, { useState } from "react";
import {
  FaUser,
  FaEnvelope,
  FaLock,
  FaEye,
  FaEyeSlash,
  FaArrowRight,
  FaMicrosoft,
  FaBookOpen,
  FaChartLine,
  FaTrophy,
  FaUserPlus,
  FaSignInAlt,
  FaSpinner,
} from "react-icons/fa";
import { FcGoogle } from "react-icons/fc";
import image from "../assets/login-images/login-img.jpg";
import logo from "/logo-images/logo.png";

const USERS_STORAGE_KEY = "smartEducationStudents";

const Signup = () => {
  const navigate = useNavigate();

  // Form states
  const [fullname, setFullname] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Password visibility
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Validation and messages
  const [err, setErr] = useState(false);
  const [errEmail, setErrEmail] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const pattern = /^[A-Za-z\u0600-\u06FF\s]+$/;
  const patternEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  // Full Name Validation
  const handleNameChange = (event) => {
    const value = event.target.value;

    setFullname(value);
    setErr(value.trim() !== "" && !pattern.test(value.trim()));
    setMessage("");
  };

  // Email Validation
  const handleEmailChange = (event) => {
    const value = event.target.value;

    setEmail(value);
    setErrEmail(value !== "" && !patternEmail.test(value));
    setMessage("");
  };

  // Signup Handler
  const handleSignup = (event) => {
    event.preventDefault();

    setMessage("");
    setMessageType("");

    // Validate Full Name
    if (!fullname.trim() || !pattern.test(fullname.trim())) {
      setErr(true);
      return;
    }

    // Validate Email
    if (!patternEmail.test(email.trim())) {
      setErrEmail(true);
      return;
    }

    // Validate Password
    if (password.length < 6) {
      setMessage("Password must contain at least 6 characters.");
      setMessageType("error");
      return;
    }

    // Confirm Password
    if (password !== confirmPassword) {
      setMessage("Passwords do not match!");
      setMessageType("error");
      return;
    }

    setIsLoading(true);

    try {
      // Get Saved Students
      const savedStudents = JSON.parse(
        localStorage.getItem(USERS_STORAGE_KEY) || "[]",
      );

      const students = Array.isArray(savedStudents) ? savedStudents : [];

      // Check Existing Email
      const existingStudent = students.find(
        (student) =>
          student.email?.toLowerCase() === email.trim().toLowerCase(),
      );

      if (existingStudent) {
        setMessage("This email is already registered.");
        setMessageType("error");
        setIsLoading(false);
        return;
      }

      // Create New Student
      const newStudent = {
        id: Date.now(),
        fullName: fullname.trim(),
        email: email.trim().toLowerCase(),
        password: password,
        role: "student",
        createdAt: new Date().toISOString(),
      };

      // Save Student in LocalStorage
      students.push(newStudent);

      localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(students));

      // Success Message
      setMessage("Account created successfully!");
      setMessageType("success");

      // Clear Form
      setFullname("");
      setEmail("");
      setPassword("");
      setConfirmPassword("");

      // Navigate to Login
      setTimeout(() => {
        navigate("/pages/login");
      }, 1000);
    } catch (error) {
      console.error("Signup storage error:", error);

      setMessage("Something went wrong. Please try again.");
      setMessageType("error");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#F3F2EE] px-4 py-8 font-sans sm:px-6 lg:px-10">
      {/* Decorative Background */}
      <div className="pointer-events-none absolute -left-40 top-[-180px] h-[520px] w-[520px] rounded-full border-[75px] border-[#DCE5E9]/70" />

      <div className="pointer-events-none absolute -right-48 bottom-[-220px] h-[620px] w-[620px] rounded-full border-[90px] border-[#E3C39D]/20" />

      <div className="pointer-events-none absolute right-[12%] top-[-230px] h-[480px] w-[480px] rounded-full bg-[#DCE8EC]/35 blur-3xl" />

      <div className="pointer-events-none absolute bottom-[-180px] left-[20%] h-[380px] w-[380px] rounded-full bg-[#E3C39D]/15 blur-3xl" />

      {/* Main Signup Card */}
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
              <FaUserPlus className="text-[13px] text-[#A68868]" />
              Join Our Community!
            </span>

            <h2 className="font-serif text-[38px] font-bold leading-[1.1] tracking-tight text-[#071739] sm:text-[35px]">
              Create Your Account
            </h2>

            <p className="mt-4 max-w-[390px] text-[14px] font-medium leading-[1.75] text-[#486382] sm:text-[13px]">
              Start your learning journey with EduSphere. Your future is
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
          <div className="relative z-10 mt-auto pt-9 translate-y-6 ml-40">
            <button
              type="button"
              onClick={() => navigate("/")}
              className="inline-flex items-center gap-2 rounded-full border border-white/90 bg-white/45 px-2 py-1.5 text-[11px] !text-[12px]  font-bold text-[#344F65] shadow-sm backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:bg-white "
            >
              Back to Home
              <FaArrowRight className="text-[10px] mt-1" />
            </button>
          </div>
        </section>

        {/* RIGHT SIDE - SIGNUP */}
        <section className="flex items-center justify-center bg-white/10 px-4 py-5 sm:px-6 lg:px-7 xl:px-9">
          <div className="w-full max-w-[410px]">
            {/* Login / Sign Up Tabs */}
            <div className="mb-5 flex rounded-full bg-white p-1">
              <button
                type="button"
                onClick={() => navigate("/pages/login")}
                className="flex flex-1 items-center justify-center gap-2 rounded-full px-2.5 py-2 text-[11px] font-semibold text-[#737D85] transition-all hover:bg-white/70 hover:text-[#071739]"
              >
                <FaSignInAlt className="text-[12px]" />
                Login
              </button>

              <div className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[#DCE8EC] px-2.5 py-2 text-[11px] font-bold text-[#071739] shadow-sm">
                <FaUserPlus className="text-[12px]" />
                Sign Up
              </div>
            </div>

            {/* Signup Heading */}
            <div className="mb-4">
              <h2 className="font-serif text-[22px] font-bold tracking-tight text-[#071739] sm:text-[24px]">
                Create Your Account
              </h2>

              <p className="mt-1 text-[10px] font-medium text-[#78838B] sm:text-[11px]">
                Enter your details to get started
              </p>
            </div>

            {/* Message */}
            {message && (
              <div
                className={`mb-2 rounded-lg border px-2.5 py-2 text-center text-[10px] font-semibold ${
                  messageType === "success"
                    ? "border-green-200 bg-green-50 text-green-600"
                    : "border-red-200 bg-red-50 text-red-600"
                }`}
              >
                {message}
              </div>
            )}

            {/* Signup Form */}
            <form className="flex flex-col gap-2" onSubmit={handleSignup}>
              {/* Full Name */}
              <div>
                <div className="relative">
                  <FaUser className="absolute left-3 top-1/2 -translate-y-1/2 text-[12px] text-[#84909A]" />

                  <input
                    type="text"
                    placeholder="Full Name"
                    required
                    value={fullname}
                    onChange={handleNameChange}
                    className="h-[40px] w-full rounded-[12px] border border-[#E2E3E0] bg-white px-3 pl-9 text-[11px] font-medium text-[#071739] outline-none transition-all placeholder:text-[#A0A6AA] focus:border-[#8099AA] focus:ring-2 focus:ring-[#DCE8EC]/60"
                  />
                </div>

                {err && (
                  <p className="mt-1 px-2 text-[9px] font-medium text-red-500">
                    Invalid full name.
                  </p>
                )}
              </div>

              {/* Email */}
              <div>
                <div className="relative">
                  <FaEnvelope className="absolute left-3 top-1/2 -translate-y-1/2 text-[12px] text-[#84909A]" />

                  <input
                    type="email"
                    placeholder="Email Address"
                    required
                    value={email}
                    onChange={handleEmailChange}
                    className="h-[40px] w-full rounded-[12px] border border-[#E2E3E0] bg-white px-3 pl-9 text-[11px] font-medium text-[#071739] outline-none transition-all placeholder:text-[#A0A6AA] focus:border-[#8099AA] focus:ring-2 focus:ring-[#DCE8EC]/60"
                  />
                </div>

                {errEmail && (
                  <p className="mt-1 px-2 text-[9px] font-medium text-red-500">
                    Invalid email address.
                  </p>
                )}
              </div>

              {/* Password */}
              <div className="relative">
                <FaLock className="absolute left-3 top-1/2 -translate-y-1/2 text-[12px] text-[#84909A]" />

                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Password"
                  required
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setMessage("");
                  }}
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

              {/* Confirm Password */}
              <div className="relative">
                <FaLock className="absolute left-3 top-1/2 -translate-y-1/2 text-[12px] text-[#84909A]" />

                <input
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Confirm Password"
                  required
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    setMessage("");
                  }}
                  className="h-[40px] w-full rounded-[12px] border border-[#E2E3E0] bg-white px-3 pl-9 pr-9 text-[11px] font-medium text-[#071739] outline-none transition-all placeholder:text-[#A0A6AA] focus:border-[#8099AA] focus:ring-2 focus:ring-[#DCE8EC]/60"
                />

                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[13px] text-[#84909A] transition-colors hover:text-[#486382]"
                  aria-label="Toggle confirm password visibility"
                >
                  {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>

              {/* Terms and Conditions */}
              <label className="flex cursor-pointer items-start gap-1.5 px-1 text-[9px] font-medium leading-4 text-[#526575]">
                <input
                  type="checkbox"
                  required
                  className="mt-0.5 h-[12px] w-[12px] cursor-pointer accent-[#486382]"
                />

                <span>
                  I agree to the Terms & Conditions and Privacy Policy
                </span>
              </label>

              {/* Create Account Button */}
              <button
                type="submit"
                disabled={isLoading}
                className="mt-0.5 flex h-[41px] w-full items-center justify-center gap-2 rounded-full bg-[#345A70] text-[11px] font-bold text-white shadow-[0_4px_12px_rgba(52,90,112,0.20)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#263F52] hover:shadow-lg active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isLoading ? (
                  <>
                    <FaSpinner className="animate-spin text-[12px]" />
                    Creating Account...
                  </>
                ) : (
                  <>
                    Create Account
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
                or sign up with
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

            {/* Login Link */}
            <p className="mt-3.5 text-center text-[10px] font-medium text-[#78838B] sm:text-[11px]">
              Already have an account?
              <button
                type="button"
                onClick={() => navigate("/pages/login")}
                className="ml-1.5 font-extrabold text-[#A68868] transition-colors hover:text-[#806344] hover:underline"
              >
                Login
              </button>
            </p>
          </div>
        </section>
      </main>
    </div>
  );
};

export default Signup;
