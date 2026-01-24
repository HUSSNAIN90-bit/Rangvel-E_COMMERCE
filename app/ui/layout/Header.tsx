"use client";
import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Search, ShoppingBag, Heart, User, Menu, X } from "lucide-react";
import { useAuthStore } from "../../lib/authStore";
import { useCartStore } from "../../lib/cartStore";
import { useWishlistStore } from "../../lib/wishlistStore";
import Image from "next/image";

export const Header: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const { isAuthenticated, user, setAuthModalOpen, logout } = useAuthStore();
  const { getTotalItems } = useCartStore();
  const { items: wishlistItems } = useWishlistStore();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // Determine filter param from URL if on /collections
  const filterParam = pathname.startsWith("/collections") ? searchParams?.get("filter") : null;
  
  const navigation = [
    { name: "Home", href: "/" },
    { name: "Collections", href: "/collections" },
    { name: "New Arrivals", href: "/collections?filter=new" },
    { name: "Sale", href: "/collections?filter=sale" },
    { name: "About", href: "/about" },
  ];

  // Defensive: Ensure navigation is always an array
  const safeNavigation = Array.isArray(navigation) ? navigation : [];

  // Helper to render user avatar, fallback to <User /> icon if not available
  const renderUserAvatar = () => {
    if (user?.avatar) {
      // If avatar is an external URL, use <img> instead of <Image>
      if (user.avatar.startsWith("http")) {
        return (
          <img
            src={user.avatar}
            alt={user.name}
            width={32}
            height={32}
            className="rounded-full object-cover"
            style={{ width: 32, height: 32 }}
          />
        );
      } else {
        // Internal avatar, safe to use <Image>
        return (
          <Image
            src={
              `${process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:5000"}${user.avatar}`
            }
            alt={user.name}
            width={32}
            height={32}
            className="rounded-full object-cover"
          />
        );
      }
    } else {
      return <User className="h-5 w-5" />;
    }
  };

  // Helper function to determine highlight for Nav items
  function getNavClass(item: { name: string; href: string }) {
    let baseClass = "text-neutral-700 hover:text-[#d97706] font-medium transition-colors duration-300";
    // Only highlight 'Collections' if there is NO filterParam
    if (
      item.name === "Collections" &&
      pathname === item.href &&
      !filterParam // only highlight if no filter
    ) {
      baseClass += " text-gold-600";
    }
    // Exact match for other links (besides Collections)
    else if (pathname === item.href && item.name !== "Collections") {
      baseClass += " text-gold-600";
    }

    // Highlighting Sale or New Arrivals based on filter
    if (
      item.name === "Sale" &&
      pathname.startsWith("/collections") &&
      filterParam === "sale"
    ) {
      baseClass += " text-gold-600 font-bold";
    } else if (
      item.name === "New Arrivals" &&
      pathname.startsWith("/collections") &&
      filterParam === "new"
    ) {
      baseClass += " text-gold-600 font-bold";
    }
    return baseClass;
  }

  // Helper for mobile
  function getMobileNavClass(item: { name: string; href: string }) {
    let base = "block px-4 py-2 text-neutral-700 hover:text-gold-600 hover:bg-neutral-50 rounded-lg transition-all duration-300";
    // Only highlight 'Collections' on mobile if there is NO filterParam
    if (
      item.name === "Collections" &&
      pathname === item.href &&
      !filterParam
    ) {
      base += " text-gold-600 font-bold";
    }
    // Highlighting Sale or New Arrivals based on filter
    else if (
      item.name === "Sale" &&
      pathname.startsWith("/collections") &&
      filterParam === "sale"
    ) {
      base += " text-gold-600 font-bold";
    } else if (
      item.name === "New Arrivals" &&
      pathname.startsWith("/collections") &&
      filterParam === "new"
    ) {
      base += " text-gold-600 font-bold";
    }
    return base;
  }

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-luxury border-b border-neutral-200">
      <div className=" mx-auto px-3 sm:px-6 lg:px-8 flex">
        <div className="flex items-center w-screen justify-between h-20">
          {/* Logo */}
          <Link href="/" className="flex-shrink-0" passHref>
            <Image
              src="/Logo.png"
              alt="Picture of the author"
              width={"60"}
              height={60}
            />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center space-x-8">
            {safeNavigation.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className={getNavClass(item)}
              >
                {item.name}
              </Link>
            ))}
          </nav>

          {/* Search Bar - Desktop */}
          <div className="hidden lg:flex items-center flex-1 max-w-md mx-8">
            <div className="relative w-full">
              <input
                type="text"
                placeholder="Search for suits, fabrics, styles..."
                className="w-full pl-10 pr-4 py-2 border border-neutral-300 rounded-full focus:ring-2 focus:ring-[#d97706] focus:border-transparent transition-all duration-300"
              />
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-neutral-400" />
            </div>
          </div>

          {/* Action Icons */}
          <div className="flex items-center space-x-4">
            {/* Mobile Search */}
            <button
              onClick={() => setIsSearchOpen(!isSearchOpen)}
              className="lg:hidden p-2 text-neutral-700 hover:text-gold-600 transition-colors duration-300"
              aria-label="Open search"
            >
              <Search className="h-5 w-5" />
            </button>

            {/* Wishlist */}
            <Link
              href="/dashboard/wishlist"
              className="relative p-2 text-neutral-700 hover:text-gold-600 transition-colors duration-300"
            >
              <Heart className="h-5 w-5" />
              {wishlistItems.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-gold-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                  {wishlistItems.length}
                </span>
              )}
            </Link>

            {/* Cart */}
            <Link
              href="/cart"
              className="relative p-2 text-neutral-700 hover:text-gold-600 transition-colors duration-300"
            >
              <ShoppingBag className="h-5 w-5" />
              {getTotalItems() > 0 && (
                <span className="absolute -top-1 -right-1 bg-gold-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                  {getTotalItems()}
                </span>
              )}
            </Link>

            {/* User Account */}
            {isAuthenticated ? (
              <div className="relative group">
                <button className="flex items-center space-x-2 p-2 text-neutral-700 hover:text-gold-600 transition-colors duration-300">
                  {renderUserAvatar()}
                  <span className="hidden sm:block text-sm font-medium">
                    {user?.name}
                  </span>
                </button>
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-luxury-lg border border-neutral-200 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300">
                  <Link
                    href="/profile/dashboard"
                    className="block px-4 py-2 text-sm text-neutral-700 hover:bg-neutral-50 rounded-t-lg"
                  >
                    Dashboard
                  </Link>
                  <Link
                    href="/profile/orders"
                    className="block px-4 py-2 text-sm text-neutral-700 hover:bg-neutral-50"
                  >
                    Orders
                  </Link>
                  <button
                    onClick={logout}
                    className="block w-full text-left px-4 py-2 text-sm text-neutral-700 hover:bg-neutral-50 rounded-b-lg"
                  >
                    Sign Out
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setAuthModalOpen(true)}
                className="p-2 text-neutral-700 cursor-pointer hover:text-gold-600 transition-colors duration-300"
              >
                <User className="h-5 w-5" />
              </button>
            )}

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="lg:hidden p-2 text-neutral-700 hover:text-gold-600 transition-colors duration-300"
              aria-label="Open menu"
            >
              {isMenuOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Search Bar */}
        {isSearchOpen && (
          <div className="lg:hidden py-4 border-t border-neutral-200">
            <div className="relative">
              <input
                type="text"
                placeholder="Search for suits, fabrics, styles..."
                className="w-full pl-10 pr-4 py-2 border border-neutral-300 rounded-full focus:ring-2 focus:ring-gold-500 focus:border-transparent"
              />
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-neutral-400" />
            </div>
          </div>
        )}

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="lg:hidden py-4 border-t border-neutral-200">
            <nav className="space-y-2">
              {safeNavigation.map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  className={getMobileNavClass(item)}
                  onClick={() => setIsMenuOpen(false)}
                >
                  {item.name}
                </Link>
              ))}
            </nav>
          </div>
        )}
      </div>
    </header>
  );
};
