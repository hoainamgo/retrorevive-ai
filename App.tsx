import React, { useState, useCallback } from 'react';
import { Header } from './components/Header';
import { ImageUploader } from './components/ImageUploader';
import { ComparisonSlider } from './components/ComparisonSlider';
import { Button } from './components/Button';
import { LoadingOverlay } from './components/LoadingOverlay';
import { restoreImage } from './services/geminiService';
import { RestorationMode, ImageState, ProcessingState } from './types';

const App: React.FC = () => {
  const [images, setImages] = useState<ImageState>({ original: null, processed: null });
  const [status, setStatus] = useState<ProcessingState>({ isProcessing: false, error: null, success: false });
  const [activeMode, setActiveMode] = useState<RestorationMode>(RestorationMode.FULL_RESTORE);

  const handleImageSelect = useCallback((base64: string) => {
    setImages({ original: base64, processed: null });
    setStatus({ isProcessing: false, error: null, success: false });
    // Reset to Full Restoration by default for new images
    setActiveMode(RestorationMode.FULL_RESTORE);
  }, []);

  const handleRestoration = async () => {
    if (!images.original) return;

    setStatus({ isProcessing: true, error: null, success: false });
    
    try {
      const restoredBase64 = await restoreImage(images.original, activeMode);
      setImages(prev => ({ ...prev, processed: restoredBase64 }));
      setStatus({ isProcessing: false, error: null, success: true });
    } catch (err: any) {
      setStatus({ isProcessing: false, error: err.message || "Đã xảy ra lỗi không mong muốn", success: false });
    }
  };

  const handleReset = () => {
    setImages({ original: null, processed: null });
    setStatus({ isProcessing: false, error: null, success: false });
  };

  const handleDownload = () => {
    if (images.processed) {
      const link = document.createElement('a');
      link.href = images.processed;
      link.download = `phuc-che-${activeMode.toLowerCase()}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  // Render Feature Cards (UI Helper)
  const FeatureCard = ({ mode, title, desc, icon, featured }: { mode: RestorationMode, title: string, desc: string, icon: React.ReactNode, featured?: boolean }) => (
    <button
      onClick={() => setActiveMode(mode)}
      disabled={status.isProcessing}
      className={`flex flex-col items-start p-4 rounded-2xl border transition-all duration-200 w-full text-left relative overflow-hidden
        ${activeMode === mode 
          ? 'bg-brand-600/10 border-brand-600' 
          : 'bg-dark-800 border-gray-800 hover:border-gray-600 hover:bg-dark-800/80'}
      `}
    >
      {featured && (
        <div className="absolute top-0 right-0 bg-brand-600 text-white text-[10px] font-bold px-2 py-1 rounded-bl-lg">
          KHUYÊN DÙNG
        </div>
      )}
      <div className={`p-2 rounded-lg mb-3 ${activeMode === mode ? 'bg-brand-600 text-white' : 'bg-gray-700 text-gray-300'}`}>
        {icon}
      </div>
      <h3 className={`font-semibold ${activeMode === mode ? 'text-brand-500' : 'text-gray-200'}`}>{title}</h3>
      <p className="text-xs text-gray-500 mt-1 leading-relaxed">{desc}</p>
    </button>
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#11111b] text-gray-100 font-sans">
      <Header />

      <main className="flex-grow flex flex-col items-center px-4 py-8 md:py-12 max-w-7xl mx-auto w-full gap-8">
        
        {/* Hero Section (Only show when no image is uploaded) */}
        {!images.original && (
          <div className="text-center space-y-4 animate-fade-in py-12">
            <h2 className="text-4xl md:text-6xl font-bold bg-gradient-to-r from-brand-400 to-blue-600 bg-clip-text text-transparent pb-2">
              Phục Chế Ảnh AI
            </h2>
            <p className="text-gray-400 max-w-2xl mx-auto text-lg">
              Tải lên bức ảnh cũ của bạn và để trí tuệ nhân tạo của chúng tôi mang lại sức sống mới cho những kỷ niệm quý giá.
            </p>
          </div>
        )}

        {/* Main Workspace */}
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Editor/Viewer */}
          <div className={`flex flex-col space-y-6 transition-all duration-500 ${!images.original ? 'lg:col-span-12 max-w-3xl mx-auto w-full' : 'lg:col-span-8'}`}>
            {!images.original ? (
              <ImageUploader onImageSelect={handleImageSelect} />
            ) : (
              <div className="relative w-full rounded-2xl bg-dark-800 p-2 border border-gray-800 shadow-2xl">
                {status.isProcessing && <LoadingOverlay />}
                
                {images.processed ? (
                  <ComparisonSlider beforeImage={images.original} afterImage={images.processed} />
                ) : (
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-black/50">
                     <img src={images.original} alt="Original" className="w-full h-full object-contain" />
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right Column: Controls */}
          {images.original && (
            <div className="lg:col-span-4 flex flex-col space-y-6 animate-slide-up">
              
              <div className="bg-dark-800/50 rounded-3xl p-5 border border-white/5">
                <h3 className="text-lg font-semibold text-white mb-4">Chế Độ Phục Chế</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
                  <FeatureCard 
                    mode={RestorationMode.FULL_RESTORE} 
                    title="Phục Hồi Toàn Diện" 
                    desc="Tự động xử lý vết xước, tô màu và làm nét ảnh."
                    featured={true}
                    icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" /></svg>}
                  />
                  <FeatureCard 
                    mode={RestorationMode.COLORIZE} 
                    title="Tô Màu (Colorize)" 
                    desc="Thêm màu sắc tự nhiên cho ảnh đen trắng."
                    icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" /></svg>}
                  />
                  <FeatureCard 
                    mode={RestorationMode.REPAIR} 
                    title="Sửa Chữa (Repair)" 
                    desc="Xóa vết nứt, vết rách và nếp gấp."
                    icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" /></svg>}
                  />
                   <FeatureCard 
                    mode={RestorationMode.ENHANCE} 
                    title="Làm Nét (Enhance)" 
                    desc="Tăng độ phân giải và làm rõ khuôn mặt."
                    icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>}
                  />
                </div>
              </div>

              <div className="flex flex-col gap-3">
                {!images.processed ? (
                  <Button 
                    onClick={handleRestoration} 
                    isLoading={status.isProcessing}
                    disabled={status.isProcessing}
                    className="w-full py-4 text-lg shadow-brand-500/25"
                  >
                     {status.isProcessing ? 'Đang xử lý...' : 'Bắt Đầu Phục Chế'}
                  </Button>
                ) : (
                  <div className="flex flex-col gap-3">
                    <Button 
                      variant="primary" 
                      onClick={handleDownload}
                      className="w-full py-3"
                      icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>}
                    >
                      Tải Ảnh Xuống
                    </Button>
                    <Button 
                      variant="secondary" 
                      onClick={handleReset}
                      className="w-full py-3"
                      icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>}
                    >
                      Thử Ảnh Khác
                    </Button>
                  </div>
                )}
              </div>

              {status.error && (
                <div className="p-4 rounded-xl bg-red-900/20 border border-red-800 text-red-200 text-sm flex items-start">
                   <svg className="w-5 h-5 mr-2 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                  <span>{status.error}</span>
                </div>
              )}
            </div>
          )}
        </div>
      </main>
      
      <footer className="py-6 text-center text-gray-600 text-sm border-t border-white/5">
        <p>© 2024 Phục Chế Ảnh AI. Powered by Google Gemini.</p>
      </footer>
    </div>
  );
};

export default App;