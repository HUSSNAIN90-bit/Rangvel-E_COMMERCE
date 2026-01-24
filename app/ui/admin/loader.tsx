'use client';

import React, { useEffect } from 'react';

const Loader: React.FC = () => {
    useEffect(() => {
        // No need for custom keyframes, using Tailwind's animate-spin
    }, []);

    return (
        <div className="flex items-center justify-center w-full p-5 flex-col z-[100]">
            <div className="w-12 h-12 border-4 border-gold-200 border-t-gold-500 rounded-full animate-spin mb-4"></div>
            <p className="text-gold-300">
                Loading...
            </p>
        </div>
    );
};

export default Loader;