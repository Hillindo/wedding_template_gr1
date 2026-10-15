import React from 'react';

const LoadingScreen = () => {
    return (
        <div className="fixed top-0 left-0 w-full h-full flex flex-col items-center justify-center gap-6 bg-white z-[9999]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo/iconpastinikah2.svg" className="w-1/3 lg:w-48 animate-bounce" alt="Memuat undangan" />
        <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-[#051E31] border-solid"></div>
      </div>
    );
  };

  export default LoadingScreen;
