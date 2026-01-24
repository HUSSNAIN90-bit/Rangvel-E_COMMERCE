'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import { Mail, Gift, Sparkles, Crown } from 'lucide-react';

export const Newsletter: React.FC = ()=> {
  const [email, setEmail] = useState('');
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [ref, inView] = useInView({
    triggerOnce: true,
    threshold: 0.1,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubscribed(true);
    setTimeout(() => {
      setIsSubscribed(false);
      setEmail('');
    }, 3000);
  };

  const benefits = [
    {
      icon: Gift,
      title: 'Exclusive Offers',
      description: 'Get 15% off your first order'
    },
    {
      icon: Sparkles,
      title: 'Early Access',
      description: 'Shop new collections first'
    },
    {
      icon: Crown,
      title: 'VIP Treatment',
      description: 'Priority customer support'
    }
  ];

  return (
    <section ref={ref} className="py-24 bg-gradient-to-r from-[#d97706] to-[#f59e0b] relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.1'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        }} />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Content */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.8 }}
            className="text-white"
          >
            <h2 className="text-4xl md:text-5xl font-playfair font-bold mb-6">
              Join the RANGVEL Family
            </h2>
            <p className="text-xl mb-8 opacity-90">
              Subscribe to our newsletter and be the first to know about new collections, 
              exclusive offers, and fashion insights from the world of Pakistani couture.
            </p>

            {/* Benefits */}
            <div className="space-y-4 mb-8">
              {benefits.map((benefit, index) => {
                const Icon = benefit.icon;
                return (
                  <motion.div
                    key={benefit.title}
                    initial={{ opacity: 0, x: -20 }}
                    animate={inView ? { opacity: 1, x: 0 } : {}}
                    transition={{ duration: 0.6, delay: 0.2 + index * 0.1 }}
                    className="flex items-center space-x-4"
                  >
                    <div className="bg-white/20 rounded-full p-2">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="font-semibold">{benefit.title}</div>
                      <div className="text-sm opacity-80">{benefit.description}</div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>

          {/* Newsletter Form */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="bg-white rounded-2xl p-8 shadow-luxury-lg"
          >
            {!isSubscribed ? (
              <>
                <div className="text-center mb-6">
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-gold-100 rounded-full mb-4">
                    <Mail className="h-8 w-8 text-gold-600" />
                  </div>
                  <h3 className="text-2xl font-playfair font-bold text-neutral-900 mb-2">
                    Stay in Style
                  </h3>
                  <p className="text-neutral-600">
                    Get the latest updates delivered to your inbox
                  </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label htmlFor="newsletter-email" className="block text-sm font-medium text-neutral-700 mb-2">
                      Email Address
                    </label>
                    <input
                      type="email"
                      id="newsletter-email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="input-luxury"
                      placeholder="Enter your email address"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full btn-primary"
                  >
                    Subscribe Now
                  </button>

                  <p className="text-xs text-neutral-500 text-center">
                    By subscribing, you agree to our Privacy Policy and Terms of Service. 
                    You can unsubscribe at any time.
                  </p>
                </form>
              </>
            ) : (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-8"
              >
                <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
                  <Gift className="h-8 w-8 text-green-600" />
                </div>
                <h3 className="text-2xl font-playfair font-bold text-neutral-900 mb-2">
                  Welcome to RANGVEL!
                </h3>
                <p className="text-neutral-600 mb-4">
                  Thank you for subscribing. Check your email for your exclusive 15% discount code!
                </p>
                <div className="bg-gold-50 border border-gold-200 rounded-lg p-4">
                  <p className="text-sm text-gold-800 font-medium">
                    Your discount code: <span className="font-bold">WELCOME15</span>
                  </p>
                </div>
              </motion.div>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
}