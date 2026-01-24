"use client";
import React, { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useAuthStore } from "../lib/authStore";

export default function VerifyEmailPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get("token");
  const verifyEmail = useAuthStore((s) => s.verifyEmail);
  const [status, setStatus] = useState<"pending" | "success" | "error">(
    "pending"
  );
  const [message, setMessage] = useState<string>("");

  useEffect(() => {
    if (!token) {
      setStatus("error");
      setMessage("Invalid or missing verification token.");
      return;
    }
    verifyEmail(token)
      .then(() => {
        setStatus("success");
        setMessage("Your email has been verified! Redirecting to home page...");
        setTimeout(() => router.push("/"), 2000);
      })
      .catch((err) => {
        setStatus("error");
        setMessage(err.message || "Verification failed.");
      });
  }, [token]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-neutral-50">
      <div className="bg-white rounded-xl shadow-lg p-8 max-w-md w-full text-center">
        {status === "pending" && (
          <>
            <div className="text-lg font-semibold text-gold-700 mb-2">
              Verifying your email...
            </div>
            <div className="text-neutral-600">Please wait.</div>
          </>
        )}
        {status === "success" && (
          <>
            <div className="text-lg font-semibold text-green-700 mb-2">
              Email Verified!
            </div>
            <div className="text-neutral-700">{message}</div>
          </>
        )}
        {status === "error" && (
          <>
            <div className="text-lg font-semibold text-red-700 mb-2">
              Verification Failed
            </div>
            <div className="text-neutral-700">{message}</div>
          </>
        )}
      </div>
    </div>
  );
}
