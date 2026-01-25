'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Eye, EyeOff, Mail, Lock, User, Facebook, Chrome } from 'lucide-react';
import { useAuthStore } from '../../lib/authStore';

export default function AuthModal() {
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState<string | null>(null);
  const [showVerifyNotice, setShowVerifyNotice] = useState(false);

  const { authMode, isAuthModalOpen, setAuthMode, login, signup, resetAuthState } = useAuthStore();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      // Client-side validation
      if (!formData.email || !formData.email.trim()) {
        setError('Email is required');
        setIsLoading(false);
        return;
      }

      if (authMode === 'login') {
        if (!formData.password || !formData.password.trim()) {
          setError('Password is required');
          setIsLoading(false);
          return;
        }
        await login(formData.email.trim(), formData.password);
      } else if (authMode === 'signup') {
        if (!formData.name || !formData.name.trim()) {
          setError('Name is required');
          setIsLoading(false);
          return;
        }
        if (!formData.password || !formData.password.trim()) {
          setError('Password is required');
          setIsLoading(false);
          return;
        }
        if (formData.password !== formData.confirmPassword) {
          setError('Passwords do not match');
          setIsLoading(false);
          return;
        }
        await signup(formData.name.trim(), formData.email.trim(), formData.password);
        setShowVerifyNotice(true);
      }
    } catch (error: any) {
      setError(error?.message || 'An error occurred.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  // Reset form state when modal closes
  React.useEffect(() => {
    if (!isAuthModalOpen) {
      setFormData({ name: '', email: '', password: '', confirmPassword: '' });
      setError(null);
      setShowVerifyNotice(false);
    }
  }, [isAuthModalOpen]);

  // Clear error when auth mode changes
  React.useEffect(() => {
    setError(null);
    setShowVerifyNotice(false);
  }, [authMode]);

  if (!isAuthModalOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative bg-white rounded-2xl shadow-luxury-lg max-w-md w-full max-h-[90vh] overflow-y-auto"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-neutral-200">
            <h2 className="text-2xl font-playfair font-semibold text-neutral-900">
              {authMode === 'login' && 'Welcome Back'}
              {authMode === 'signup' && 'Create Account'}
              {authMode === 'forgot-password' && 'Reset Password'}
            </h2>
            <button
              onClick={resetAuthState}
              className="p-2 cursor-pointer hover:bg-neutral-100 rounded-full transition-colors duration-300"
              type="button"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="p-6">
            {error && error.toLowerCase().includes("verify your email") ? (
              <div className="mb-4 text-yellow-700 bg-yellow-100 border border-yellow-200 rounded px-4 py-2 text-sm">
                {error}
              </div>
            ) : error && (
              <div className="mb-4 text-red-600 bg-red-100 border border-red-200 rounded px-4 py-2 text-sm">
                {error}
              </div>
            )}
            {showVerifyNotice ? (
              <div className="text-center space-y-4">
                <div className="text-lg font-semibold text-gold-700">Please verify your email</div>
                <div className="text-neutral-700">We have sent a verification link to your email address. Please check your inbox and click the link to activate your account. <br/> <span className='text-sm text-neutral-500'>(The link will expire in 1 minute.)</span></div>
              </div>
            ) : (
              <>
                {/* Social Login */}
                {authMode !== 'forgot-password' && (
                  <div className="space-y-3 mb-6">
                    <button
                      className="w-full flex items-center justify-center space-x-3 py-3 px-4 border border-neutral-300 rounded-lg hover:bg-neutral-50 transition-colors duration-300"
                      type="button"
                      onClick={() => window.location.href = 'http://localhost:5000/api/auth/google'}
                    >
                      <Chrome className="h-5 w-5 text-red-500" />
                      <span>Continue with Google</span>
                    </button>
                    <button
                      className="w-full flex items-center justify-center space-x-3 py-3 px-4 border border-neutral-300 rounded-lg hover:bg-neutral-50 transition-colors duration-300"
                      type="button"
                    >
                      <Facebook className="h-5 w-5 text-blue-600" />
                      <span>Continue with Facebook</span>
                    </button>

                    <div className="relative">
                      <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-neutral-300" />
                      </div>
                      <div className="relative flex justify-center text-sm">
                        <span className="px-2 bg-white text-neutral-500">or</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-4">
                  {authMode === 'signup' && (
                    <div>
                      <label htmlFor="name" className="block text-sm font-medium text-neutral-700 mb-2">
                        Full Name
                      </label>
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-neutral-400" />
                        <input
                          type="text"
                          id="name"
                          name="name"
                          value={formData.name}
                          onChange={handleInputChange}
                          className="w-full pl-10 pr-4 py-3 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-gold-500 focus:border-transparent transition-all duration-300"
                          placeholder="Enter your full name"
                          required
                        />
                      </div>
                    </div>
                  )}

                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-neutral-700 mb-2">
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-neutral-400" />
                      <input
                        type="email"
                        id="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        className="w-full pl-10 pr-4 py-3 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-gold-500 focus:border-transparent transition-all duration-300"
                        placeholder="Enter your email"
                        required
                      />
                    </div>
                  </div>

                  {authMode !== 'forgot-password' && (
                    <div>
                      <label htmlFor="password" className="block text-sm font-medium text-neutral-700 mb-2">
                        Password
                      </label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-neutral-400" />
                        <input
                          type={showPassword ? 'text' : 'password'}
                          id="password"
                          name="password"
                          value={formData.password}
                          onChange={handleInputChange}
                          className="w-full pl-10 pr-12 py-3 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-gold-500 focus:border-transparent transition-all duration-300"
                          placeholder="Enter your password"
                          required
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 transform -translate-y-1/2 text-neutral-400 hover:text-neutral-600"
                        >
                          {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                        </button>
                      </div>
                    </div>
                  )}

                  {authMode === 'signup' && (
                    <div>
                      <label htmlFor="confirmPassword" className="block text-sm font-medium text-neutral-700 mb-2">
                        Confirm Password
                      </label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-neutral-400" />
                        <input
                          type={showPassword ? 'text' : 'password'}
                          id="confirmPassword"
                          name="confirmPassword"
                          value={formData.confirmPassword}
                          onChange={handleInputChange}
                          className="w-full pl-10 pr-4 py-3 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-gold-500 focus:border-transparent transition-all duration-300"
                          placeholder="Confirm your password"
                          required
                        />
                      </div>
                    </div>
                  )}

                  {authMode === 'login' && (
                    <div className="flex items-center justify-between">
                      <label className="flex items-center">
                        <input type="checkbox" className="rounded border-neutral-300 text-gold-600 focus:ring-gold-500" />
                        <span className="ml-2 text-sm text-neutral-600">Remember me</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => setAuthMode('forgot-password')}
                        className="text-sm text-gold-600 hover:text-gold-700 font-medium"
                      >
                        Forgot password?
                      </button>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isLoading ? (
                      <div className="flex items-center justify-center">
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                      </div>
                    ) : (
                      <>
                        {authMode === 'login' && 'Sign In'}
                        {authMode === 'signup' && 'Create Account'}
                        {authMode === 'forgot-password' && 'Send Reset Link'}
                      </>
                    )}
                  </button>
                </form>
              </>
            )}

            {/* Footer */}
            <div className="mt-6 text-center">
              {authMode === 'login' && (
                <p className="text-sm text-neutral-600">
                  Don't have an account?{' '}
                  <button
                    onClick={() => setAuthMode('signup')}
                    className="text-gold-600 hover:text-gold-700 font-medium"
                    type="button"
                  >
                    Sign up
                  </button>
                </p>
              )}
              {authMode === 'signup' && (
                <p className="text-sm text-neutral-600">
                  Already have an account?{' '}
                  <button
                    onClick={() => setAuthMode('login')}
                    className="text-gold-600 hover:text-gold-700 font-medium"
                    type="button"
                  >
                    Sign in
                  </button>
                </p>
              )}
              {authMode === 'forgot-password' && (
                <p className="text-sm text-neutral-600">
                  Remember your password?{' '}
                  <button
                    onClick={() => setAuthMode('login')}
                    className="text-gold-600 hover:text-gold-700 font-medium"
                    type="button"
                  >
                    Sign in
                  </button>
                </p>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}