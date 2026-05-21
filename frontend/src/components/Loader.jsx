import React from 'react';

const Loader = ({ size = 'md', text = 'Loading...', fullScreen = false }) => {
  const sizeClasses = {
    sm: 'w-6 h-6 border-2',
    md: 'w-10 h-10 border-3',
    lg: 'w-16 h-16 border-4',
  };

  const containerStyle = fullScreen
    ? 'fixed inset-0 z-50 bg-dark-900/80 backdrop-blur-md flex flex-col items-center justify-center'
    : 'flex flex-col items-center justify-center p-6';

  return (
    <div className={containerStyle}>
      <div className="relative flex items-center justify-center">
        {/* Animated outer ring */}
        <div
          className={`${sizeClasses[size]} rounded-full border-t-indigo-500 border-r-indigo-400 border-b-transparent border-l-transparent animate-spin`}
        ></div>
        {/* Static inner ring */}
        <div
          className={`${sizeClasses[size]} rounded-full border-slate-700/50 absolute`}
        ></div>
      </div>
      {text && (
        <p className="mt-4 text-slate-400 text-sm font-medium animate-pulse tracking-wide font-sans">
          {text}
        </p>
      )}
    </div>
  );
};

export default Loader;
