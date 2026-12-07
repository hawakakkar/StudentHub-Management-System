import React, { useState } from "react";
import { Lock, Eye, EyeOff } from "lucide-react";

export default function PasswordInput() {
  const [password, setpassword] = useState("");
  const [confirmpassword, setconfirmpassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  return (
    <div className="flex flex-col gap-3">
      {/* Password */}
      <div className="relative">
        <Lock className="absolute left-5 top-1/2 -translate-y-1/2 text-[17px] text-slate-600" />

        <input
          type={showPassword ? "text" : "password"}
          placeholder="Password"
          required
          value={password}
          onChange={(event) => setpassword(event.target.value)}
          className="h-[45px] w-full rounded-full border border-white/80 bg-white/45 pl-14 pr-12 text-[13px] font-medium text-[#071d49] shadow-[0_3px_12px_rgba(31,38,135,0.07)] outline-none backdrop-blur-xl transition-all placeholder:text-[13px] placeholder:text-slate-500 focus:border-blue-400 focus:bg-white/75 focus:ring-2 focus:ring-blue-100"
        />

        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          className="absolute right-5 top-1/2 -translate-y-1/2 text-[17px] text-slate-600 hover:text-[#071d49]"
          aria-label="Toggle password visibility"
        >
          {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>

      {/* Confirm Password */}
      <div className="relative">
        <Lock className="absolute left-5 top-1/2 -translate-y-1/2 text-[17px] text-slate-600" />

        <input
          type={showConfirmPassword ? "text" : "password"}
          placeholder="Confirm Password"
          required
          value={confirmpassword}
          onChange={(event) => setconfirmpassword(event.target.value)}
          className="h-[45px] w-full rounded-full border border-white/80 bg-white/45 pl-14 pr-12 text-[13px] font-medium text-[#071d49] shadow-[0_3px_12px_rgba(31,38,135,0.07)] outline-none backdrop-blur-xl transition-all placeholder:text-[13px] placeholder:text-slate-500 focus:border-blue-400 focus:bg-white/75 focus:ring-2 focus:ring-blue-100"
        />

        <button
          type="button"
          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
          className="absolute right-5 top-1/2 -translate-y-1/2 text-[17px] text-slate-600 hover:text-[#071d49]"
          aria-label="Toggle confirm password visibility"
        >
          {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>

      {confirmpassword !== "" && password !== confirmpassword && (
        <p className="ml-5 text-xs text-red-500">Password does not match!</p>
      )}
    </div>
  );
}
