"use client";
import React, { useEffect, useState } from 'react'
import { motion } from 'framer-motion';
import Image from 'next/image';
import { Edit, User } from 'lucide-react';
import { useAuthStore } from '@/app/lib/authStore';

export default function Dashboard() {
    const { user } = useAuthStore();
    const [userName, setUserName] = useState<string>("");
    const [userEmail, setUserEmail] = useState<string>("");
    const [userAddress, setUserAddress] = useState<string>("");
    const [userPhoneNo, setUserPhoneNo] = useState<string>("");

    useEffect(() => {
        setUserName(user?.name || "");
        setUserEmail(user?.email || "");
        setUserAddress(user?.address || "");
        setUserPhoneNo(user?.mobileNumber || "");
    }, [user]);
    const renderUserAvatar = () => {
        if (user?.avatar) {
          // If avatar is an external URL, use <img> instead of <Image>
          if (user.avatar.startsWith("http")) {
            return (
              <img
                src={user.avatar}
                alt={user.name}
                className="rounded-full w-full h-full object-cover"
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
                width={100}
                height={100}
                className="rounded-full object-cover"
              />
            );
          }
        } else {
          return <User className="h-20 w-20" />;
        }
      };
    

    return (
        <section className='bg-white w-full h-full rounded-lg px-20 py-10 overflow-auto'>
            <h2 className='text-3xl font-bold'>My Profile</h2>
            <div className='flex justify-between mt-10'>
                <form className='flex flex-col gap-5' >
                    <div className='flex flex-col gap-2'>
                        <label className='text-md font-semibold'>Full Name</label> <div className=' w-[400px]'>
                            <input type="text" className='input-luxury' value={userName} disabled />
                        </div>
                    </div>
                    <div className='flex flex-col gap-2'>
                        <label className='text-md font-semibold'>Email:</label> <div className=' w-[400px]'>
                            <input type="text" className='input-luxury' value={userEmail} disabled />
                        </div>
                    </div>
                    <div className='flex flex-col gap-2'>
                        <label className='text-md font-semibold'>Phone no:</label> <div className=' w-[400px]'>
                            <input type="text" className='input-luxury' value={userPhoneNo} disabled />
                        </div>
                    </div>
                    <div className='flex flex-col gap-2'>
                        <label className='text-md font-semibold'>Address:</label> <div className=' w-[500px]'>
                            <textarea className='input-luxury' cols={5} value={userAddress} disabled >
                            </textarea>
                        </div>
                    </div>
                    <button className='btn-primary mt-5 items-center  flex gap-2 w-fit '>
                        <Edit className='w-4' />
                        <span>Edit</span>
                    </button>
                </form>
                <div>
                    <div className='w-50 h-50 rounded-full bg-gray-100 flex justify-center items-center overflow-hidden'>
                        {renderUserAvatar()}
                    </div>
                </div>
            </div>
        </section>
    )
}
