import React from 'react'
import { Eye,Upload } from 'lucide-react';
const RecipientsPreview = ({recipients}) => {
  return (
    <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-8 hover:shadow-2xl transition-all duration-300">
      <div className="flex items-center gap-3 mb-8">
        <div className="p-3 bg-green-50 rounded-xl shadow-sm">
          <Eye className="w-6 h-6 text-green-600" />
        </div>
        <h2 className="text-2xl font-bold text-gray-800">
          Recipients Preview
        </h2>
      </div>
      
     {
     recipients.length === 0 ?
     <div className="flex flex-col items-center justify-center py-16 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200 hover:border-gray-300 transition-colors duration-200">
        <div className="p-6 bg-gray-100 rounded-full mb-6 shadow-inner">
          <Upload className="w-12 h-12 text-gray-400" />
        </div>
        <p className="text-gray-600 text-lg mb-3 font-medium">Upload a file to see recipients</p>
        <p className="text-sm text-gray-400">Supports Excel (.xlsx) and CSV files</p>
      </div>

      :

      <div className="mt-4">
                  <h4 className="text-sm font-semibold text-gray-700 mb-2">Recipients Preview:</h4>
                  <div className="max-h-40 overflow-y-auto bg-white rounded-lg border border-green-200 p-3">
                    {recipients.slice(0, 10).map((recipient, index) => (
                      <div key={recipient.id} className="flex justify-between items-center py-1 text-sm">
                        <span className="text-gray-600">{recipient?.name}</span>
                        <span className="text-gray-500 text-xs">{recipient?.email}</span>
                      </div>
                    ))}
                    {recipients.length > 10 && (
                      <div className="text-center text-sm text-gray-500 mt-2 pt-2 border-t">
                        ... and {recipients?.length - 10} more recipients
                      </div>
                    )}
                  </div>
                </div>


}

         
    </div>
  );
};


export default RecipientsPreview
