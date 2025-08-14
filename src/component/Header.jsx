import React, { useContext } from 'react';
import EmailConfiguration from './EmailConfiguration';
import { AppContext } from '../context/AppContext';



const Header = () => {
    const { recipientName } = useContext(AppContext);

  console.log(recipientName)
  return (
    <div className="bg-gradient-to-r from-white to-blue-50/30 rounded-2xl shadow-lg border border-gray-100 p-6 sm:p-8 mb-8 hover:shadow-xl transition-all duration-300">
      <div className="flex flex-col lg:flex-row justify-between items-center lg:items-start gap-6">
        
        {/* Left Content */}
        <div className="flex-1 text-center lg:text-left">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 mb-3 tracking-tight">
            Bulk Mail Sender
          </h1>
          <p className="text-gray-600 text-base sm:text-lg font-medium leading-relaxed">
            Send personalized emails to multiple recipients from Excel/CSV files
          </p>
        </div>
        
        {/* Right Box */}
        <div className="bg-white rounded-2xl p-4 sm:p-6 shadow-md border border-gray-100 min-w-[150px] sm:min-w-[180px] text-center">
          <div className="text-4xl sm:text-5xl font-black text-blue-600 mb-2 tracking-tight">
            {recipientName.length}
          </div>
          <div className="text-gray-500 text-xs sm:text-sm font-semibold uppercase tracking-wider">
            Total Recipients
          </div>
        </div>

      </div>
    </div>
  );
};

export default Header;
