"use client";
import { useEffect } from "react";
import { isAdminLogin } from "@/app/lib/services/admin/adminHandling";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  useEffect(() => {
    isAdminLogin();
  }, []);

  return (
    <section className="absolute top-0 bg-gold-100 left-0 flex justify-center items-center h-screen w-full bg-black z-[1005]">
      {children}
    </section>
  );
}
