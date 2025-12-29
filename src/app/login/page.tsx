"use client";

import { useState } from "react";
import {
  signInWithEmailAndPassword,
  signInWithPopup,
} from "firebase/auth";
import { FirebaseError } from "firebase/app";
import { auth, googleProvider } from "@/lib/firebase";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { syncUserAndRedirect } from "@/lib/authHelper";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const router = useRouter();

  const handleError = (error: unknown) => {
    if (error instanceof FirebaseError) {
      alert(error.message);
    } else {
      alert("Có lỗi xảy ra, vui lòng thử lại");
    }
  };

  // 🔐 Login Email / Password
  const loginEmail = async () => {
    try {
      setLoading(true);
      const res = await signInWithEmailAndPassword(
        auth,
        email,
        password
      );

      // ✅ sync user + role + redirect
      await syncUserAndRedirect(res.user, router);

    } catch (error) {
      handleError(error);
    } finally {
      setLoading(false);
    }
  };

  // 🔐 Login Google
  const loginGoogle = async () => {
    try {
      setLoading(true);
      const res = await signInWithPopup(auth, googleProvider);

      // ✅ sync user + role + redirect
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
          Login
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
        <div className="mb-2 relative">
          <label className="text-sm text-gray-500">Password</label>
          <input
            type={showPassword ? "text" : "password"}
            placeholder="Type your password"
            className="w-full border-b outline-none py-2 pr-10"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            className="absolute right-2 top-8 text-gray-400 hover:text-gray-600"
          >
            {showPassword ? "Ẩn" : "Hiện"}
          </button>
        </div>

        <div className="text-right text-sm text-gray-400 mb-6 cursor-pointer hover:underline">
          Forgot password?
        </div>

        {/* Login Button */}
        <button
          onClick={loginEmail}
          disabled={loading}
          className="w-full py-3 rounded-full text-white font-semibold
                     bg-linear-to-r from-cyan-400 to-pink-500 hover:opacity-90 transition"
        >
          {loading ? "Loading..." : "LOGIN"}
        </button>

        {/* Social */}
        <div className="text-center text-gray-400 text-sm my-6">
          Or Sign In Using
        </div>

        <div className="flex justify-center gap-4">
          <button
            onClick={loginGoogle}
            className="w-12 h-12 rounded-full border flex items-center justify-center hover:bg-gray-100"
          >
            <Image
              src="/google.svg"
              alt="Google"
              width={24}
              height={24}
              priority
            />
          </button>
        </div>

        <div className="text-center text-sm text-gray-400 mt-8">
          Or Sign Up Using
        </div>

        <Link href="/register">
          <div className="text-center text-pink-400 font-semibold text-sm cursor-pointer hover:underline">
            SIGN UP
          </div>
        </Link>
      </div>
    </div>
  );
}
