import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import PasswordInput from "./PasswordInput";
import { FcGoogle } from "react-icons/fc";
import { FaMicrosoft, FaApple } from "react-icons/fa";
import { User, Mail, ArrowRight, GraduationCap, Users } from "lucide-react";

const logo = "/logo-images/logo.png";

export default function SignUpForm() {
  const navigate = useNavigate();

  const [role, setRole] = useState("student");
  const [fullname, setfullname] = useState("");
  const [Email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmpassword, setConfirmpassword] = useState("");

  const [err, seterr] = useState(false);
  const [errEmail, setErremail] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const pattern = /^[A-Za-z\u0600-\u06FF\s]+$/;
  const patternEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const change = (event) => {
    const value = event.target.value;

    setfullname(value);
    seterr(value.trim() !== "" && !pattern.test(value.trim()));
    setMessage("");
  };

  const ChangeEmail = (event) => {
    const emailValue = event.target.value;

    setEmail(emailValue);
    setErremail(emailValue !== "" && !patternEmail.test(emailValue));
    setMessage("");
  };

  const handleSignup = (event) => {
    event.preventDefault();

    setMessage("");
    setMessageType("");

    if (role !== "student") {
      setMessage("Teacher registration is currently unavailable.");
      setMessageType("error");
      return;
    }

    if (!fullname.trim() || !pattern.test(fullname.trim())) {
      seterr(true);
      return;
    }

    if (!patternEmail.test(Email.trim())) {
      setErremail(true);
      return;
    }

    if (password.length < 6) {
      setMessage("Password must contain at least 6 characters.");
      setMessageType("error");
      return;
    }

    if (password !== confirmpassword) {
      setMessage("Passwords do not match!");
      setMessageType("error");
      return;
    }

    try {
      const savedStudents = JSON.parse(
        localStorage.getItem("smartEducationStudents") || "[]",
      );

      const students = Array.isArray(savedStudents) ? savedStudents : [];

      const existingStudent = students.find(
        (student) => student.email.toLowerCase() === Email.trim().toLowerCase(),
      );

      if (existingStudent) {
        setMessage("This email is already registered.");
        setMessageType("error");
        return;
      }

      const newStudent = {
        id: Date.now(),
        fullName: fullname.trim(),
        email: Email.trim().toLowerCase(),
        password: password,
        role: "student",
        createdAt: new Date().toISOString(),
      };

      students.push(newStudent);

      localStorage.setItem("smartEducationStudents", JSON.stringify(students));

      setMessage("Account created successfully!");
      setMessageType("success");

      setfullname("");
      setEmail("");
      setPassword("");
      setConfirmpassword("");

      setTimeout(() => {
        navigate("/pages/login");
      }, 1000);
    } catch (error) {
      setMessage("Something went wrong. Please try again.");
      setMessageType("error");
    }
  };

  return (
    <div className="mx-auto mt-0 flex max-h-[650px] w-full max-w-[480px] flex-col overflow-y-auto rounded-[30px] border border-white/75 bg-white/45 p-5 shadow-[0_8px_35px_rgba(31,38,135,0.16)] backdrop-blur-2xl transition-all duration-300 sm:p-6 lg:ml-3 xl:ml-5">
      {/* Sign Up Header */}
      <div className="mb-4 mt-0 flex flex-col items-center text-center">
        <img
          src={logo}
          alt="Logo"
          className="mb-1 h-[60px] w-[70px] object-contain"
        />

        <h2 className="text-[18px] font-bold tracking-tight text-[#071d49] sm:text-[20px]">
          Sign Up to Your Account
        </h2>

        <p className="mt-1 text-[11px] font-medium text-slate-600">
          Fill in the details below to get started
        </p>
      </div>

      {/* Role Selection */}
      <div className="mb-4 flex items-center gap-2">
        <button
          type="button"
          onClick={() => {
            setRole("student");
            setMessage("");
          }}
          className={`flex h-[36px] flex-1 items-center justify-center gap-1 rounded-full border border-white/70 px-1 text-[10px] font-semibold transition-all sm:text-[12px] ${
            role === "student"
              ? "border-[#071d49] bg-[#071d49] text-white shadow-[0_5px_15px_rgba(7,29,73,0.25)]"
              : "bg-white/40 text-[#071d49] shadow-sm backdrop-blur-xl hover:bg-white/70"
          }`}
        >
          <User size={14} />
          Student
        </button>

        <button
          type="button"
          onClick={() => {
            setRole("teacher");
            setMessage("Teacher registration is currently unavailable.");
            setMessageType("error");
          }}
          className={`flex h-[36px] flex-1 items-center justify-center gap-1 rounded-full border border-white/70 px-1 text-[10px] font-semibold transition-all sm:text-[12px] ${
            role === "teacher"
              ? "border-[#071d49] bg-[#071d49] text-white shadow-[0_5px_15px_rgba(7,29,73,0.25)]"
              : "bg-white/40 text-[#071d49] shadow-sm backdrop-blur-xl hover:bg-white/70"
          }`}
        >
          <Users size={14} />
          Teacher
        </button>
      </div>

      {/* Sign Up Form */}
      <form onSubmit={handleSignup} className="flex flex-col gap-2">
        {/* Full Name */}
        <div>
          <div className="relative">
            <User className="absolute left-5 top-1/2 -translate-y-1/2 text-[15px] text-slate-600" />

            <input
              type="text"
              placeholder="Full Name"
              required
              value={fullname}
              onChange={change}
              className="h-[40px] w-full rounded-full border border-white/80 bg-white/45 pl-12 pr-5 text-[12px] font-medium text-[#071d49] shadow-[0_3px_12px_rgba(31,38,135,0.07)] outline-none backdrop-blur-xl transition-all placeholder:text-[12px] placeholder:text-slate-500 focus:border-blue-400 focus:bg-white/75 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          {err && (
            <p className="ml-5 mt-1 text-[10px] text-red-600">
              Invalid full name.
            </p>
          )}
        </div>

        {/* Email */}
        <div>
          <div className="relative">
            <Mail className="absolute left-5 top-1/2 -translate-y-1/2 text-[15px] text-slate-600" />

            <input
              type="email"
              placeholder="Email Address"
              required
              value={Email}
              onChange={ChangeEmail}
              className="h-[40px] w-full rounded-full border border-white/80 bg-white/45 pl-12 pr-5 text-[12px] font-medium text-[#071d49] shadow-[0_3px_12px_rgba(31,38,135,0.07)] outline-none backdrop-blur-xl transition-all placeholder:text-[12px] placeholder:text-slate-500 focus:border-blue-400 focus:bg-white/75 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          {errEmail && (
            <p className="ml-5 mt-1 text-[10px] text-red-600">
              Invalid email address.
            </p>
          )}
        </div>

        {/* Password Fields */}
        <PasswordInput
          password={password}
          setPassword={setPassword}
          confirmpassword={confirmpassword}
          setConfirmpassword={setConfirmpassword}
        />

        {/* Terms */}
        <label className="flex cursor-pointer items-start gap-2 px-2 text-[10px] font-semibold text-[#082050]">
          <input
            type="checkbox"
            required
            className="mt-0.5 h-[14px] w-[14px] shrink-0 accent-[#082050]"
          />
          <span>I agree to the Terms & Conditions and Privacy Policy</span>
        </label>

        {/* Messages */}
        {message && (
          <p
            className={`rounded-lg px-3 py-2 text-center text-[11px] font-semibold ${
              messageType === "success"
                ? "bg-green-100 text-green-700"
                : "bg-red-100 text-red-600"
            }`}
          >
            {message}
          </p>
        )}

        {/* Create Account */}
        <button
          type="submit"
          disabled={role !== "student"}
          className="mt-1 flex h-[40px] w-full items-center justify-center gap-3 rounded-full bg-[#082050] text-[12px] font-semibold text-white shadow-[0_5px_18px_rgba(7,29,73,0.20)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#0953CB] hover:shadow-xl active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <GraduationCap size={16} />
          Create Account
          <ArrowRight size={16} />
        </button>
      </form>

      {/* Divider */}
      <div className="my-3 flex items-center gap-3">
        <div className="h-px flex-1 bg-slate-400/40" />

        <span className="whitespace-nowrap text-[11px] font-medium text-slate-600">
          or sign up with
        </span>

        <div className="h-px flex-1 bg-slate-400/40" />
      </div>

      {/* Social Sign Up */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          className="flex h-[32px] flex-1 items-center justify-center gap-1 rounded-full border border-white/80 bg-white/45 px-1 text-[10px] font-semibold text-[#071d49] shadow-sm backdrop-blur-xl transition-all hover:-translate-y-0.5 hover:bg-white/75"
        >
          <FcGoogle size={14} />
          Google
        </button>

        <button
          type="button"
          className="flex h-[32px] flex-1 items-center justify-center gap-1 rounded-full border border-white/80 bg-white/45 px-1 text-[10px] font-semibold text-[#071d49] shadow-sm backdrop-blur-xl transition-all hover:-translate-y-0.5 hover:bg-white/75"
        >
          <FaMicrosoft size={14} color="#00a4ef" />
          Microsoft
        </button>

        <button
          type="button"
          className="flex h-[32px] flex-1 items-center justify-center gap-1 rounded-full border border-white/80 bg-white/45 px-1 text-[10px] font-semibold text-[#071d49] shadow-sm backdrop-blur-xl transition-all hover:-translate-y-0.5 hover:bg-white/75"
        >
          <FaApple size={15} />
          Apple
        </button>
      </div>

      {/* Sign In */}
      <p className="mt-3 text-center text-[11px] font-medium text-slate-700">
        Already have an account?
        <a
          href="/pages/login"
          className="ml-2 font-extrabold text-[#082050] transition-colors hover:text-[#0953CB] hover:underline"
        >
          Sign in
        </a>
      </p>
    </div>
  );
}
