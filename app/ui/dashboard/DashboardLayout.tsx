"use client";
import React, { useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { User, Package, Heart, MapPin, Settings, LogOut, Loader2 } from "lucide-react";
import { useAuthStore } from "@/app/lib/authStore";

const SERVER_URL =
  process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:5000";

const navigation = [
  { name: "Overview", href: "/dashboard", icon: User },
  { name: "Orders", href: "/dashboard/orders", icon: Package },
  { name: "Wishlist", href: "/dashboard/wishlist", icon: Heart },
  { name: "Addresses", href: "/dashboard/addresses", icon: MapPin },
  { name: "Profile", href: "/dashboard/profile", icon: Settings },
];

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  children,
}) => {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout, initialAuthChecked } = useAuthStore();

  useEffect(() => {
    if (initialAuthChecked && !user) {
      router.replace("/login");
    }
  }, [initialAuthChecked, user, router]);

  if (!initialAuthChecked) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-gold-600" />
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-neutral-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 ">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-luxury p-6 sticky top-8">
              {/* User Info */}
              <div className="text-center mb-6 pb-6 border-b border-neutral-200">
                {user?.avatar ? (
                  <div className="w-20 h-20 rounded-full overflow-hidden mx-auto mb-4 bg-neutral-100 flex items-center justify-center">
                    {user.avatar.startsWith("http") ? (
                      <img
                        src={user.avatar}
                        alt={user.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Image
                        src={`${SERVER_URL}${user.avatar}`}
                        alt={user.name}
                        width={80}
                        height={80}
                        className="object-cover"
                      />
                    )}
                  </div>
                ) : (
                  <div className="w-20 h-20 bg-gold-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <User className="h-10 w-10 text-gold-600" />
                  </div>
                )}
                <h2 className="text-lg font-semibold text-neutral-900">
                  {user?.name}
                </h2>
                <p className="text-sm text-neutral-600 truncate px-2">
                  {user?.email}
                </p>
              </div>

              {/* Navigation */}
              <nav className="space-y-2">
                {navigation.map((item) => {
                  const Icon = item.icon;

                  return (
                    <Link
                      key={item.name}
                      href={item.href}
                      className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors duration-300 ${
                        pathname === item.href
                          ? "bg-gold-50 text-gold-700 border-r-2 border-gold-500"
                          : "text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900"
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                      <span className="font-medium">{item.name}</span>
                    </Link>
                  );
                })}

                <button
                  onClick={logout}
                  className="w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-neutral-600 hover:bg-red-50 hover:text-red-600 transition-colors duration-300"
                >
                  <LogOut className="h-5 w-5" />
                  <span className="font-medium">Sign Out</span>
                </button>
              </nav>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3 overflow-auto">{children}</div>
        </div>
      </div>
    </div>
  );
};