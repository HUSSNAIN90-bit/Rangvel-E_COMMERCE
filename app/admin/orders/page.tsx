'use client'
import OrderManagement from "@/app/ui/admin/OrderManagement";
import React from "react";
import { useEffect } from "react";
import { isAdminLogin } from "@/app/lib/services/admin/adminHandling";  

const Orders = () => {
    
  return (
    <>
      <OrderManagement />
    </>
  );
};

export default Orders;
