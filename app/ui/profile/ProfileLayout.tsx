import { div } from 'framer-motion/client'
import React from 'react'
import ProfileSideBar from './ProfileSideBar'

export const ProfileLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className=' flex bg-neutral-50'>
        <ProfileSideBar />
        <div className='w-full bg-neutral-100 h-[88vh]  p-5'>
            {children}
        </div>
    </div>
  )
}
