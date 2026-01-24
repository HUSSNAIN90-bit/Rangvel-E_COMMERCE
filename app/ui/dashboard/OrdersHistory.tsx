import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Package, Eye, Download, RotateCcw, MessageCircle } from 'lucide-react';

const orders = [
  {
    id: 'RNG-001',
    date: '2024-01-15',
    status: 'Delivered',
    total: 45000,
    items: [
      {
        name: 'Royal Emerald Bridal Suite',
        image: 'https://images.pexels.com/photos/1536619/pexels-photo-1536619.jpeg?auto=compress&cs=tinysrgb&w=100&h=100&fit=crop',
        price: 45000,
        quantity: 1
      }
    ],
    tracking: 'TRK123456789',
    deliveryDate: '2024-01-18'
  },
  {
    id: 'RNG-002',
    date: '2024-01-10',
    status: 'Processing',
    total: 28000,
    items: [
      {
        name: 'Golden Threads Formal',
        image: 'https://images.pexels.com/photos/1040945/pexels-photo-1040945.jpeg?auto=compress&cs=tinysrgb&w=100&h=100&fit=crop',
        price: 28000,
        quantity: 1
      }
    ],
    tracking: 'TRK123456790',
    estimatedDelivery: '2024-01-20'
  },
  {
    id: 'RNG-003',
    date: '2024-01-05',
    status: 'Shipped',
    total: 32000,
    items: [
      {
        name: 'Elegant Ivory Suite',
        image: 'https://images.pexels.com/photos/1926769/pexels-photo-1926769.jpeg?auto=compress&cs=tinysrgb&w=100&h=100&fit=crop',
        price: 32000,
        quantity: 1
      }
    ],
    tracking: 'TRK123456791',
    estimatedDelivery: '2024-01-22'
  }
];

export const OrdersHistory: React.FC = () => {
  const [selectedOrder, setSelectedOrder] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState('all');

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Delivered':
        return 'bg-green-100 text-green-800';
      case 'Processing':
        return 'bg-orange-100 text-orange-800';
      case 'Shipped':
        return 'bg-blue-100 text-blue-800';
      case 'Cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-neutral-100 text-neutral-800';
    }
  };

  const filteredOrders = filterStatus === 'all' 
    ? orders 
    : orders.filter(order => order.status.toLowerCase() === filterStatus);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-playfair font-bold text-neutral-900">Order History</h1>
          <p className="text-neutral-600">Track and manage your orders</p>
        </div>
        
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="border border-neutral-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-gold-500 focus:border-transparent"
        >
          <option value="all">All Orders</option>
          <option value="processing">Processing</option>
          <option value="shipped">Shipped</option>
          <option value="delivered">Delivered</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {/* Orders List */}
      <div className="space-y-4">
        {filteredOrders.map((order, index) => (
          <motion.div
            key={order.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
            className="bg-white rounded-xl shadow-luxury overflow-hidden"
          >
            {/* Order Header */}
            <div className="p-6 border-b border-neutral-200">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-neutral-900">
                    Order #{order.id}
                  </h3>
                  <p className="text-sm text-neutral-600">
                    Placed on {new Date(order.date).toLocaleDateString()}
                  </p>
                </div>
                
                <div className="flex items-center space-x-4">
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(order.status)}`}>
                    {order.status}
                  </span>
                  <span className="text-lg font-bold text-neutral-900">
                    ₨{order.total.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>

            {/* Order Items */}
            <div className="p-6">
              <div className="space-y-4">
                {order.items.map((item, itemIndex) => (
                  <div key={itemIndex} className="flex items-center space-x-4">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-16 h-16 object-cover rounded-lg"
                    />
                    <div className="flex-1">
                      <h4 className="font-medium text-neutral-900">{item.name}</h4>
                      <p className="text-sm text-neutral-600">
                        Quantity: {item.quantity} • ₨{item.price.toLocaleString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Tracking Info */}
              {order.tracking && (
                <div className="mt-6 p-4 bg-neutral-50 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm font-medium text-neutral-900">
                        Tracking Number: {order.tracking}
                      </div>
                      <div className="text-sm text-neutral-600">
                        {order.deliveryDate 
                          ? `Delivered on ${new Date(order.deliveryDate).toLocaleDateString()}`
                          : `Estimated delivery: ${new Date(order.estimatedDelivery!).toLocaleDateString()}`
                        }
                      </div>
                    </div>
                    <Package className="h-5 w-5 text-neutral-400" />
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="mt-6 flex flex-wrap gap-3">
                <button className="btn-outline flex items-center space-x-2">
                  <Eye className="h-4 w-4" />
                  <span>View Details</span>
                </button>
                
                <button className="btn-outline flex items-center space-x-2">
                  <Download className="h-4 w-4" />
                  <span>Download Invoice</span>
                </button>

                {order.status === 'Delivered' && (
                  <>
                    <button className="btn-outline flex items-center space-x-2">
                      <RotateCcw className="h-4 w-4" />
                      <span>Return/Exchange</span>
                    </button>
                    
                    <button className="btn-outline flex items-center space-x-2">
                      <MessageCircle className="h-4 w-4" />
                      <span>Write Review</span>
                    </button>
                  </>
                )}

                {order.status === 'Processing' && (
                  <button className="btn-outline text-red-600 border-red-300 hover:bg-red-50">
                    Cancel Order
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {filteredOrders.length === 0 && (
        <div className="text-center py-12">
          <Package className="h-16 w-16 text-neutral-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-neutral-900 mb-2">
            No orders found
          </h3>
          <p className="text-neutral-600 mb-6">
            {filterStatus === 'all' 
              ? "You haven't placed any orders yet."
              : `No orders with status "${filterStatus}" found.`
            }
          </p>
          <button className="btn-primary">
            Start Shopping
          </button>
        </div>
      )}
    </div>
  );
};