import React, { useRef } from 'react';

interface ImageUploaderProps {
  onImageSelect: (base64: string) => void;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageSelect }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const processFile = (file: File) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        onImageSelect(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      processFile(file);
    }
  };

  return (
    <div 
      className="w-full max-w-2xl mx-auto"
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      <div 
        className="relative group cursor-pointer flex flex-col items-center justify-center w-full h-80 border-2 border-dashed border-gray-600 rounded-3xl bg-dark-800/50 hover:bg-dark-800 hover:border-brand-500 transition-all duration-300"
        onClick={() => fileInputRef.current?.click()}
      >
        <div className="flex flex-col items-center justify-center pt-5 pb-6 relative z-10">
          <div className="p-4 rounded-full bg-gray-800/50 mb-4 group-hover:scale-110 transition-transform duration-300 text-brand-500">
            <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
            </svg>
          </div>
          <p className="mb-2 text-lg font-medium text-white text-center">Nhấn để tải ảnh hoặc kéo thả vào đây</p>
          <p className="text-sm text-gray-400">Hỗ trợ JPEG, PNG, WEBP</p>
        </div>
        <div className="absolute inset-0 bg-gradient-to-tr from-brand-500/5 to-transparent rounded-3xl pointer-events-none" />
      </div>
      <input 
        type="file" 
        ref={fileInputRef} 
        className="hidden" 
        accept="image/*"
        onChange={handleFileChange}
      />
    </div>
  );
};