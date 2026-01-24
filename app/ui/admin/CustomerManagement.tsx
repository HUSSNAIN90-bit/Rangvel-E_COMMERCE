import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Filter, Eye, Mail, Phone } from 'lucide-react';

const customers = [
  {
    id: '1',
    name: 'Sarah Ahmed',
    email: 'sarah@example.com',
    phone: '+92 300 1234567',
    orders: 5,
    totalSpent: 125000,
    joinDate: '2023-06-15',
    status: 'Active'
  },
  {
    id: '2',
    name: 'Fatima Khan',
    email: 'fatima@example.com',
    phone: '+92 301 2345678',
    orders: 3,
    totalSpent: 85000,
    joinDate: '2023-08-22',
    status: 'Active'
  },
  {
    id: '3',
    name: 'Ayesha Ali',
    email: 'ayesha@example.com',
    phone: '+92 302 3456789',
    orders: 8,
    totalSpent: 200000,
    joinDate: '2023-03-10',
    status: 'VIP'
  }
];

export const CustomerManagement: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'VIP':
        return 'bg-gold-100 text-gold-800';
      case 'Active':
        return 'bg-green-100 text-green-800';
      case 'Inactive':
        return 'bg-neutral-100 text-neutral-800';
      default:
        return 'bg-neutral-100 text-neutral-800';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-playfair font-bold text-neutral-900">Customer Management</h1>
        <p className="text-neutral-600">Manage your customer database</p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-luxury p-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-neutral-400" />
              <input
                type="text"
                placeholder="Search customers..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-gold-500 focus:border-transparent"
              />
            </div>
          </div>
          
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="border border-neutral-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-gold-500 focus:border-transparent"
          >
            <option value="all">All Customers</option>
            <option value="vip">VIP</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
          
          <button className="btn-outline flex items-center space-x-2">
            <Filter className="h-4 w-4" />
            <span>More Filters</span>
          </button>
        </div>
      </div>

      {/* Customers Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="bg-white rounded-xl shadow-luxury overflow-hidden"
      >
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-neutral-50">
              <tr>
                <th className="text-left py-4 px-6 font-semibold text-neutral-900">Customer</th>
                <th className="text-left py-4 px-6 font-semibold text-neutral-900">Contact</th>
                <th className="text-left py-4 px-6 font-semibold text-neutral-900">Orders</th>
                <th className="text-left py-4 px-6 font-semibold text-neutral-900">Total Spent</th>
                <th className="text-left py-4 px-6 font-semibold text-neutral-900">Join Date</th>
                <th className="text-left py-4 px-6 font-semibold text-neutral-900">Status</th>
                <th className="text-left py-4 px-6 font-semibold text-neutral-900">Actions</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((customer) => (
                <tr key={customer.id} className="border-b border-neutral-100">
                  <td className="py-4 px-6">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-gold-100 rounded-full flex items-center justify-center">
                        <span className="text-gold-600 font-semibold">
                          {customer.name.split(' ').map(n => n[0]).join('')}
                        </span>
                      </div>
                      <div>
                        <div className="font-medium text-neutral-900">{customer.name}</div>
                        <div className="text-sm text-neutral-600">ID: {customer.id}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <div className="space-y-1">
                      <div className="text-sm text-neutral-900">{customer.email}</div>
                      <div className="text-sm text-neutral-600">{customer.phone}</div>
                    </div>
                  </td>
                  <td className="py-4 px-6 font-medium text-neutral-900">{customer.orders}</td>
                  <td className="py-4 px-6 font-medium text-neutral-900">
                    ₨{customer.totalSpent.toLocaleString()}
                  </td>
                  <td className="py-4 px-6 text-neutral-600">
                    {new Date(customer.joinDate).toLocaleDateString()}
                  </td>
                  <td className="py-4 px-6">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(customer.status)}`}>
                      {customer.status}
                    </span>
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex items-center space-x-2">
                      <button className="p-2 text-neutral-600 hover:text-blue-600 transition-colors duration-300">
                        <Eye className="h-4 w-4" />
                      </button>
                      <button className="p-2 text-neutral-600 hover:text-green-600 transition-colors duration-300">
                        <Mail className="h-4 w-4" />
                      </button>
                      <button className="p-2 text-neutral-600 hover:text-blue-600 transition-colors duration-300">
                        <Phone className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
};