import React from 'react';

interface CardProps {
  title?: string;
  subtitle?: string;
  children: React.ReactNode;
  className?: string;
  icon?: string;
}

const Card: React.FC<CardProps> = ({ title, subtitle, children, className = '', icon }) => {
  return (
    <div className={`bg-white border border-slate-200/60 shadow-sm rounded-2xl p-6 hover:shadow-md transition-shadow duration-300 ${className}`}>
      {title && (
        <div className="flex items-center gap-3 mb-5">
          {icon && (
            <div className="w-10 h-10 rounded-xl bg-violet-50 flex items-center justify-center text-xl">
              {icon}
            </div>
          )}
          <div>
            <h3 className="text-lg font-extrabold text-slate-800 tracking-tight leading-none">{title}</h3>
            {subtitle && <p className="text-xs text-slate-500 mt-1 font-medium">{subtitle}</p>}
          </div>
        </div>
      )}
      <div className="relative">
        {children}
      </div>
    </div>
  );
};

export default Card;