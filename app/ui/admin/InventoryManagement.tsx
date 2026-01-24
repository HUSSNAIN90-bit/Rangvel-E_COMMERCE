import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Filter, AlertTriangle, TrendingUp, TrendingDown } from 'lucide-react';

const inventory = [
  {
    id: '1',
    name: 'Royal Emerald Bridal Suite',
    sku: 'RNG-BRD-001',
    category: 'Bridal',
    stock: 15,
    reserved: 3,
    available: 12,
    reorderLevel: 5,
    status: 'In Stock'
  },
  {
    id: '2',
    name: 'Golden Threads Formal',
    sku: 'RNG-FRM-002',
    category: 'Formal',
    stock: 8,
    reserved: 2,
    available: 6,
    reorderLevel: 10,
    status: 'Low Stock'
  },
  {
    id: '3',
    name: 'Festive Bloom Collection',
    sku: 'RNG-FST-003',
    category: 'Festive',
    stock: 0,
    reserved: 0,
    available: 0,
    reorderLevel: 5,
    status: 'Out of Stock'
  }
];

export const InventoryManagement: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'In Stock':
        return 'bg-green-100 text-green-800';
      case 'Low Stock':
        return 'bg-orange-100 text-orange-800';
      case 'Out of Stock':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-neutral-100 text-neutral-800';
    }
  };

  const getStockIcon = (status: string) => {
    switch (status) {
      case 'Low Stock':
        return <TrendingDown className="h-4 w-4 text-orange-500" />;
      case 'Out of Stock':
        return <AlertTriangle className="h-4 w-4 text-red-500" />;
      default:
        return <TrendingUp className="h-4 w-4 text-green-500" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-playfair font-bold text-neutral-900">Inventory Management</h1>
        <p className="text-neutral-600">Track and manage your product inventory</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl shadow-luxury p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-neutral-600">Total Products</p>
              <p className="text-2xl font-bold text-neutral-900">156</p>
            </div>
            <TrendingUp className="h-8 w-8 text-green-500" />
          </div>
        </div>
        
        <div className="bg-white rounded-xl shadow-luxury p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-neutral-600">Low Stock</p>
              <p className="text-2xl font-bold text-orange-600">12</p>
            </div>
            <TrendingDown className="h-8 w-8 text-orange-500" />
          </div>
        </div>
        
        <div className="bg-white rounded-xl shadow-luxury p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-neutral-600">Out of Stock</p>
              <p className="text-2xl font-bold text-red-600">5</p>
            </div>
            <AlertTriangle className="h-8 w-8 text-red-500" />
          </div>
        </div>
        
        <div className="bg-white rounded-xl shadow-luxury p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-neutral-600">Total Value</p>
              <p className="text-2xl font-bold text-neutral-900">₨4.2M</p>
            </div>
            <TrendingUp className="h-8 w-8 text-green-500" />
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-luxury p-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-neutral-400" />
              <input
                type="text"
                placeholder="Search inventory..."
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
            <option value="all">All Status</option>
            <option value="in-stock">In Stock</option>
            <option value="low-stock">Low Stock</option>
            <option value="out-of-stock">Out of Stock</option>
          </select>
          
          <button className="btn-outline flex items-center space-x-2">
            <Filter className="h-4 w-4" />
            <span>More Filters</span>
          </button>
        </div>
      </div>

      {/* Inventory Table */}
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
                <th className="text-left py-4 px-6 font-semibold text-neutral-900">Product</th>
                <th className="text-left py-4 px-6 font-semibold text-neutral-900">SKU</th>
                <th className="text-left py-4 px-6 font-semibold text-neutral-900">Category</th>
                <th className="text-left py-4 px-6 font-semibold text-neutral-900">Stock</th>
                <th className="text-left py-4 px-6 font-semibold text-neutral-900">Reserved</th>
                <th className="text-left py-4 px-6 font-semibold text-neutral-900">Available</th>
                <th className="text-left py-4 px-6 font-semibold text-neutral-900">Status</th>
              </tr>
            </thead>
            <tbody>
              {inventory.map((item) => (
                <tr key={item.id} className="border-b border-neutral-100">
                  <td className="py-4 px-6">
                    <div className="font-medium text-neutral-900">{item.name}</div>
                  </td>
                  <td className="py-4 px-6 text-neutral-600">{item.sku}</td>
                  <td className="py-4 px-6 text-neutral-600">{item.category}</td>
                  <td className="py-4 px-6">
                    <div className="flex items-center space-x-2">
                      {getStockIcon(item.status)}
                      <span className="font-medium text-neutral-900">{item.stock}</span>
                    </div>
                  </td>
                  <td className="py-4 px-6 text-neutral-600">{item.reserved}</td>
                  <td className="py-4 px-6 font-medium text-neutral-900">{item.available}</td>
                  <td className="py-4 px-6">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(item.status)}`}>
                      {item.status}
                    </span>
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