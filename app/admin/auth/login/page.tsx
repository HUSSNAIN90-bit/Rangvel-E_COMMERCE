"use client";
import React, { useState,useEffect } from "react";
import { adminLogin, isAdminLogin } from "@/app/lib/services/admin/adminHandling";

const Login = () => {
  const [username, setUsername] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [error, setError] = useState("");

    

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      try {
        await adminLogin({ data: { username, password } });
        window.location.href = "/admin";
      } catch (err) {
        setError("Invalid credentials");
      }
    };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5 px-10 py-10 rounded-lg card-luxury">
      <h1 className="text-3xl font-bold">Admin Login</h1>
      <div className="flex flex-col gap-3 w-[400px]">
        <label htmlFor="username" className="text-sm font-medium">
          Username
        </label>
        <input
          required
          type="text"
          className=" input-luxury"
          placeholder="Enter your username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />
      </div>
      <div className="flex flex-col gap-3 w-[400px]">
        <label htmlFor="password" className="text-sm font-medium">
          Password
        </label>
        <input
          type="password"
          className=" input-luxury"
          placeholder="Enter your password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </div>
      <button type="submit" className="mt-3 btn-primary">
        Login
      </button>
    </form>
  );
};

export default Login;
