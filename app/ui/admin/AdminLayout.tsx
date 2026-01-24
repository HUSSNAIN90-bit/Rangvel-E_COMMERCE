"use client";
import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  Package,
  ShoppingCart,
  Users,
  Warehouse,
  Settings,
  LogOut,
} from "lucide-react";
import { logoutAdmin } from "@/app/lib/services/admin/adminHandling";

const navigation = [
  { name: "Dashboard", href: "/admin", icon: BarChart3 },
  { name: "Products", href: "/admin/products", icon: Package },
  { name: "Orders", href: "/admin/orders", icon: ShoppingCart },
  { name: "Settings", href: "/admin/settings", icon: Settings },
];


export const AdminLayout = ({ children }: { children: React.ReactNode }) => {
  const pathname = usePathname();

  const handleAdminLogout = async () => {
    const res =  await logoutAdmin();
    if (res.status === 200) {
      window.location.href = "/";
    } else {
      console.error("Failed to log out");
    }
  }
  return (
    <div className="min-h-screen bg-neutral-50">
      <div className="flex">
        {/* Sidebar */}
        <div className="w-64 bg-white shadow-luxury h-screen">
          <div className="p-6 border-b border-neutral-200">
            <h1 className="text-xl font-playfair font-bold text-gradient">
              RANGVEL Admin
            </h1>
          </div>

          <nav className="p-6 space-y-2">
            {navigation.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;

              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors duration-300 ${
                    isActive
                      ? "bg-gold-50 text-gold-700 border-r-2 border-gold-500"
                      : "text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900"
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  <span className="font-medium">{item.name}</span>
                </Link>
              );
            })}

            <button onClick={()=>handleAdminLogout()} className="cursor-pointer w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-neutral-600 hover:bg-red-50 hover:text-red-600 transition-colors duration-300">
              <LogOut className="h-5 w-5" />
              <span className="font-medium">Sign Out</span>
            </button>
          </nav>
        </div>

        {/* Main Content */}
        <div className="flex-1 p-8">{children}</div>
      </div>
    </div>
  );
};

