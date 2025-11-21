import React from 'react';

export const LoadingOverlay: React.FC = () => {
  return (
    <div className="absolute inset-0 z-20 bg-black/80 backdrop-blur-sm flex flex-col items-center justify-center rounded-2xl">
      <div className="relative">
        {/* Pulse Ring */}
        <div className="absolute -inset-4 rounded-full bg-brand-500/20 animate-ping"></div>
        <div className="relative w-16 h-16 border-4 border-gray-700 border-t-brand-500 rounded-full animate-spin"></div>
      </div>
      <h3 className="mt-6 text-xl font-semibold text-white">Đang xử lý hình ảnh</h3>
      <p className="mt-2 text-gray-400 text-sm animate-pulse">AI đang thực hiện phép màu...</p>
    </div>
  );
};