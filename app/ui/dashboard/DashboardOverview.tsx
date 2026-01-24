import React from 'react';
import { motion } from 'framer-motion';
import { Package, Heart, MapPin, Clock, Star, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';

const stats = [
  { name: 'Total Orders', value: '12', icon: Package, color: 'blue' },
  { name: 'Wishlist Items', value: '8', icon: Heart, color: 'red' },
  { name: 'Saved Addresses', value: '3', icon: MapPin, color: 'green' },
  { name: 'Pending Orders', value: '2', icon: Clock, color: 'orange' },
];

const recentOrders = [
  {
    id: 'RNG-001',
    date: '2024-01-15',
    status: 'Delivered',
    total: 45000,
    items: 2
  },
  {
    id: 'RNG-002',
    date: '2024-01-10',
    status: 'Processing',
    total: 28000,
    items: 1
  },
  {
    id: 'RNG-003',
    date: '2024-01-05',
    status: 'Shipped',
    total: 32000,
    items: 1
  }
];

export const DashboardOverview: React.FC = () => {
  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="bg-gradient-to-r from-gold-600 to-gold-500 rounded-2xl p-8 text-white"
      >
        <h1 className="text-3xl font-playfair font-bold mb-2">
          Welcome back, Sarah!
        </h1>
        <p className="text-gold-100 mb-6">
          Here's what's happening with your account today.
        </p>
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <Star className="h-5 w-5 text-gold-200" />
            <span className="text-sm">VIP Member</span>
          </div>
          <div className="flex items-center space-x-2">
            <TrendingUp className="h-5 w-5 text-gold-200" />
            <span className="text-sm">₨105,000 Total Spent</span>
          </div>
        </div>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.name}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              className="bg-white rounded-xl shadow-luxury p-6"
            >
              <div className="flex items-center">
                <div className={`p-3 rounded-lg bg-${stat.color}-100`}>
                  <Icon className={`h-6 w-6 text-${stat.color}-600`} />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-neutral-600">{stat.name}</p>
                  <p className="text-2xl font-bold text-neutral-900">{stat.value}</p>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Recent Orders */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.4 }}
        className="bg-white rounded-xl shadow-luxury p-6"
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-neutral-900">Recent Orders</h2>
          <Link
            to="/dashboard/orders"
            className="text-gold-600 hover:text-gold-700 font-medium text-sm"
          >
            View All
          </Link>
        </div>

        <div className="space-y-4">
          {recentOrders.map((order) => (
            <div
              key={order.id}
              className="flex items-center justify-between p-4 border border-neutral-200 rounded-lg hover:border-gold-300 transition-colors duration-300"
            >
              <div>
                <div className="font-semibold text-neutral-900">#{order.id}</div>
                <div className="text-sm text-neutral-600">
                  {new Date(order.date).toLocaleDateString()} • {order.items} item{order.items > 1 ? 's' : ''}
                </div>
              </div>
              <div className="text-right">
                <div className="font-semibold text-neutral-900">
                  ₨{order.total.toLocaleString()}
                </div>
                <div className={`text-sm px-2 py-1 rounded-full ${
                  order.status === 'Delivered' ? 'bg-green-100 text-green-800' :
                  order.status === 'Processing' ? 'bg-orange-100 text-orange-800' :
                  'bg-blue-100 text-blue-800'
                }`}>
                  {order.status}
                </div>
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Quick Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.6 }}
        className="grid grid-cols-1 md:grid-cols-3 gap-6"
      >
        <Link
          to="/products"
          className="bg-white rounded-xl shadow-luxury p-6 hover:shadow-luxury-lg transition-all duration-300 text-center group"
        >
          <div className="w-12 h-12 bg-gold-100 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-gold-200 transition-colors duration-300">
            <Package className="h-6 w-6 text-gold-600" />
          </div>
          <h3 className="font-semibold text-neutral-900 mb-2">Shop New Arrivals</h3>
          <p className="text-sm text-neutral-600">Discover our latest collection</p>
        </Link>

        <Link
          to="/dashboard/wishlist"
          className="bg-white rounded-xl shadow-luxury p-6 hover:shadow-luxury-lg transition-all duration-300 text-center group"
        >
          <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-red-200 transition-colors duration-300">
            <Heart className="h-6 w-6 text-red-600" />
          </div>
          <h3 className="font-semibold text-neutral-900 mb-2">View Wishlist</h3>
          <p className="text-sm text-neutral-600">8 items waiting for you</p>
        </Link>

        <Link
          to="/dashboard/profile"
          className="bg-white rounded-xl shadow-luxury p-6 hover:shadow-luxury-lg transition-all duration-300 text-center group"
        >
          <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-blue-200 transition-colors duration-300">
            <Settings className="h-6 w-6 text-blue-600" />
          </div>
          <h3 className="font-semibold text-neutral-900 mb-2">Update Profile</h3>
          <p className="text-sm text-neutral-600">Manage your account settings</p>
        </Link>
      </motion.div>
    </div>
  );
};