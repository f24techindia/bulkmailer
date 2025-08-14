import { CheckCircle, Info } from 'lucide-react';
import React from 'react'

const Instructions = () => {
  const instructions = [
    { text: "Upload Excel/CSV with columns:", highlight: "email and name", bgColor: "bg-blue-50", iconColor: "text-blue-600" },
    { text: "Use Gmail App Password for authentication", bgColor: "bg-amber-50", iconColor: "text-amber-600" },
    { text: "Personalize emails with {name} placeholder", bgColor: "bg-green-50", iconColor: "text-green-600" },
    { text: "Adjust delay to avoid rate limiting", bgColor: "bg-purple-50", iconColor: "text-purple-600" },
  ];

  return (
    <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-8 hover:shadow-2xl transition-all duration-300">
      <div className="flex items-center gap-3 mb-8">
        <div className="p-3 bg-amber-50 rounded-xl shadow-sm">
          <Info className="w-6 h-6 text-amber-600" />
        </div>
        <h2 className="text-2xl font-bold text-gray-800">
          Instructions
        </h2>
      </div>
      
      <div className="space-y-5">
        {instructions.map((instruction, index) => (
          <div key={index} className={`flex items-start gap-4 p-5 ${instruction.bgColor} rounded-2xl hover:shadow-md transition-all duration-200 border border-opacity-20`}>
            <div className="p-2 bg-white rounded-xl flex-shrink-0 shadow-sm">
              <CheckCircle className={`w-5 h-5 ${instruction.iconColor}`} />
            </div>
            <div>
              <p className="text-gray-700 leading-relaxed font-medium">
                {instruction.text}
                {instruction.highlight && (
                  <span className="font-bold text-gray-900 ml-1">
                    {instruction.highlight}
                  </span>
                )}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Instructions
