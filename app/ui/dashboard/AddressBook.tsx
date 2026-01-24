import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Plus, Edit, Trash2, Home, Building } from 'lucide-react';

const addresses = [
  {
    id: '1',
    type: 'home',
    title: 'Home',
    name: 'Sarah Ahmed',
    address: '123 Main Street, Block A',
    city: 'Karachi',
    state: 'Sindh',
    postalCode: '75500',
    country: 'Pakistan',
    phone: '+92 300 1234567',
    isDefault: true
  },
  {
    id: '2',
    type: 'office',
    title: 'Office',
    name: 'Sarah Ahmed',
    address: '456 Business District, Floor 5',
    city: 'Karachi',
    state: 'Sindh',
    postalCode: '75600',
    country: 'Pakistan',
    phone: '+92 300 1234567',
    isDefault: false
  }
];

export const AddressBook: React.FC = () => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingAddress, setEditingAddress] = useState<string | null>(null);

  const getAddressIcon = (type: string) => {
    switch (type) {
      case 'home':
        return Home;
      case 'office':
        return Building;
      default:
        return MapPin;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header*/}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-playfair font-bold text-neutral-900">Address Book</h1>
          <p className="text-neutral-600">Manage your delivery addresses</p>
        </div>
        
        <button
          onClick={() => setShowAddForm(true)}
          className="btn-primary flex items-center space-x-2"
        >
          <Plus className="h-4 w-4" />
          <span>Add New Address</span>
        </button>
      </div>

      {/* Addresses Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {addresses.map((address, index) => {
          const Icon = getAddressIcon(address.type);
          
          return (
            <motion.div
              key={address.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className={`bg-white rounded-xl shadow-luxury p-6 relative ${
                address.isDefault ? 'ring-2 ring-gold-500' : ''
              }`}
            >
              {address.isDefault && (
                <div className="absolute top-4 right-4">
                  <span className="bg-gold-500 text-white text-xs font-semibold px-2 py-1 rounded-full">
                    Default
                  </span>
                </div>
              )}

              <div className="flex items-start space-x-4">
                <div className="p-3 bg-neutral-100 rounded-lg">
                  <Icon className="h-6 w-6 text-neutral-600" />
                </div>
                
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-neutral-900 mb-2">
                    {address.title}
                  </h3>
                  
                  <div className="space-y-1 text-sm text-neutral-600 mb-4">
                    <div className="font-medium text-neutral-900">{address.name}</div>
                    <div>{address.address}</div>
                    <div>{address.city}, {address.state} {address.postalCode}</div>
                    <div>{address.country}</div>
                    <div>{address.phone}</div>
                  </div>

                  <div className="flex items-center space-x-3">
                    <button
                      onClick={() => setEditingAddress(address.id)}
                      className="text-gold-600 hover:text-gold-700 font-medium text-sm flex items-center space-x-1"
                    >
                      <Edit className="h-4 w-4" />
                      <span>Edit</span>
                    </button>
                    
                    {!address.isDefault && (
                      <button className="text-neutral-600 hover:text-neutral-900 font-medium text-sm">
                        Set as Default
                      </button>
                    )}
                    
                    <button className="text-red-600 hover:text-red-700 font-medium text-sm flex items-center space-x-1">
                      <Trash2 className="h-4 w-4" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Add New Address Form */}
      {showAddForm && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="bg-white rounded-xl shadow-luxury p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-neutral-900">Add New Address</h2>
            <button
              onClick={() => setShowAddForm(false)}
              className="text-neutral-500 hover:text-neutral-700"
            >
              ×
            </button>
          </div>

          <form className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  Address Type
                </label>
                <select className="input-luxury">
                  <option value="home">Home</option>
                  <option value="office">Office</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  Address Title
                </label>
                <input
                  type="text"
                  className="input-luxury"
                  placeholder="e.g., Home, Office"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  Full Name
                </label>
                <input
                  type="text"
                  className="input-luxury"
                  placeholder="Enter full name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  Phone Number
                </label>
                <input
                  type="tel"
                  className="input-luxury"
                  placeholder="+92 300 1234567"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-2">
                Street Address
              </label>
              <input
                type="text"
                className="input-luxury"
                placeholder="House number, street name"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  City
                </label>
                <input
                  type="text"
                  className="input-luxury"
                  placeholder="City"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  State/Province
                </label>
                <select className="input-luxury">
                  <option value="">Select State</option>
                  <option value="Punjab">Punjab</option>
                  <option value="Sindh">Sindh</option>
                  <option value="KPK">Khyber Pakhtunkhwa</option>
                  <option value="Balochistan">Balochistan</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-2">
                  Postal Code
                </label>
                <input
                  type="text"
                  className="input-luxury"
                  placeholder="Postal code"
                />
              </div>
            </div>

            <div className="flex items-center">
              <input
                type="checkbox"
                id="setDefault"
                className="rounded border-neutral-300 text-gold-600 focus:ring-gold-500"
              />
              <label htmlFor="setDefault" className="ml-2 text-sm text-neutral-700">
                Set as default address
              </label>
            </div>

            <div className="flex justify-end space-x-4">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button type="submit" className="btn-primary">
                Save Address
              </button>
            </div>
          </form>
        </motion.div>
      )}
    </div>
  );
};