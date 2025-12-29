"use client";

import { useState } from "react";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { FirebaseError } from "firebase/app";
import { auth } from "@/lib/firebase";
import { useRouter } from "next/navigation";
import { syncUserAndRedirect } from "@/lib/authHelper";

export default function RegisterPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const router = useRouter();

  const handleError = (error: unknown) => {
    if (error instanceof FirebaseError) {
      alert(error.message);
    } else {
      alert("Có lỗi xảy ra, vui lòng thử lại");
    }
  };

  const register = async () => {
    if (!email || !password || !confirmPassword) {
      alert("Vui lòng nhập đầy đủ thông tin");
      return;
    }

    if (password.length < 6) {
      alert("Mật khẩu phải từ 6 ký tự trở lên");
      return;
    }

    if (password !== confirmPassword) {
      alert("Mật khẩu xác nhận không khớp");
      return;
    }

    try {
      setLoading(true);

      // 1️⃣ Tạo user Firebase Auth
      const res = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );

      // 2️⃣ Sync user + role + redirect
      await syncUserAndRedirect(res.user, router);

    } catch (error) {
      handleError(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-linear-to-br from-cyan-400 via-purple-500 to-pink-500">
      <div className="bg-white w-380px rounded-2xl shadow-xl p-8">
        <h1 className="text-2xl text-pink-400 font-bold text-center mb-6">
          Sign Up
        </h1>

        {/* Email */}
        <div className="mb-4">
          <label className="text-sm text-gray-500">Email</label>
          <input
            type="email"
            placeholder="Type your email"
            className="w-full border-b outline-none py-2"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        {/* Password */}
        <div className="mb-4 relative">
          <label className="text-sm font-medium text-gray-700">
            Password
          </label>

          <input
            type={showPassword ? "text" : "password"}
            placeholder="Enter your password"
            className="w-full border-b border-gray-300 outline-none py-2 pr-14
                       text-gray-900 placeholder:text-gray-400 focus:border-pink-500"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            className="absolute right-0 top-8 text-sm font-medium text-pink-500 hover:underline"
          >
            {showPassword ? "Ẩn" : "Hiện"}
          </button>
        </div>

        {/* Confirm Password */}
        <div className="mb-2 relative">
          <label className="text-sm font-medium text-gray-700">
            Confirm Password
          </label>

          <input
            type={showConfirmPassword ? "text" : "password"}
            placeholder="Confirm your password"
            className="w-full border-b border-gray-300 outline-none py-2 pr-14
                       text-gray-900 placeholder:text-gray-400 focus:border-pink-500"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />

          <button
            type="button"
            onClick={() =>
              setShowConfirmPassword((prev) => !prev)
            }
            className="absolute right-0 top-8 text-sm font-medium text-pink-500 hover:underline"
          >
            {showConfirmPassword ? "Ẩn" : "Hiện"}
          </button>
        </div>

        {/* Register Button */}
        <button
          onClick={register}
          disabled={loading}
          className="w-full mt-6 py-3 rounded-full text-white font-semibold
                     bg-linear-to-r from-cyan-400 to-pink-500 hover:opacity-90 transition"
        >
          {loading ? "Loading..." : "SIGN UP"}
        </button>

        <div className="text-center text-sm text-gray-400 mt-8">
          Already have an account?
        </div>
        <div
          onClick={() => router.push("/login")}
          className="text-center text-pink-400 font-semibold text-sm cursor-pointer hover:underline"
        >
          LOGIN
        </div>
      </div>
    </div>
  );
}
