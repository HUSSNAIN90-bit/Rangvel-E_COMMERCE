"use client";
import { useEffect, useState } from "react";
import { ProfileLayout } from "../ui/profile/ProfileLayout";
import { useAuthStore } from "../lib/authStore";
import { profileApi } from "../lib/services/auth/auth";

export default function Layout({
    children,
  }: {
    children: React.ReactNode;
  }) {
    const { isAuthenticated, user, setAuthModalOpen, setAuthMode, setUser } = useAuthStore();
    const [isChecking, setIsChecking] = useState(true);

    useEffect(() => {
      // Check authentication on mount
      const checkAuth = async () => {
        try {
          // Try to fetch user profile to verify authentication
          const res = await profileApi();
          if (res.data.user) {
            setUser(res.data.user);
          } else {
            // No user found, open auth modal
            setAuthMode('login');
            setAuthModalOpen(true);
          }
        } catch (error) {
          // Not authenticated or error, open auth modal
          setAuthMode('login');
          setAuthModalOpen(true);
        } finally {
          setIsChecking(false);
        }
      };

      // If we already have a user, skip the check
      if (user && isAuthenticated) {
        setIsChecking(false);
      } else {
        checkAuth();
      }
    }, []); // Only run on mount

    useEffect(() => {
      // If authentication status changes to false, open modal
      if (!isAuthenticated && !isChecking) {
        setAuthMode('login');
        setAuthModalOpen(true);
      }
    }, [isAuthenticated, isChecking, setAuthModalOpen, setAuthMode]);

    // Show loading state while checking authentication
    if (isChecking) {
      return (
        <div className="flex items-center justify-center min-h-screen bg-neutral-50">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
            <p className="text-neutral-600">Checking authentication...</p>
          </div>
        </div>
      );
    }

    // If not authenticated, show message (AuthModal is already in root layout)
    if (!isAuthenticated) {
      return (
        <div className="flex items-center justify-center min-h-screen bg-neutral-50">
          <div className="text-center">
            <h2 className="text-2xl font-semibold text-neutral-900 mb-2">Please Login</h2>
            <p className="text-neutral-600">You need to be logged in to access your profile.</p>
            <p className="text-sm text-neutral-500 mt-2">The login modal should appear automatically.</p>
          </div>
        </div>
      );
    }

    // If authenticated, show profile content
    return (
      <ProfileLayout>
        {children}
      </ProfileLayout>
    );
  }