import React, { useState, useEffect } from 'react';
import { X, Calendar, FolderPlus } from 'lucide-react';

const NewFolderModal = ({ isOpen, onClose, onCreateFolder, defaultName = '' }) => {
  const [folderName, setFolderName] = useState(defaultName);
  const [description, setDescription] = useState('');

  useEffect(() => {
    if (isOpen) {
      setFolderName(defaultName);
      setDescription(defaultName ? `MPESA Reports - ${defaultName}` : '');
    }
  }, [isOpen, defaultName]);

  const getTodayDate = () => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  };

  const getYesterdayDate = () => {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    return yesterday.toISOString().split('T')[0];
  };

  const getThisWeekDate = () => {
    const today = new Date();
    const firstDay = new Date(today.setDate(today.getDate() - today.getDay()));
    return firstDay.toISOString().split('T')[0];
  };

  const handleQuickDate = (date, label) => {
    setFolderName(date);
    setDescription(`MPESA Reports - ${label}`);
  };

  const handleCreate = () => {
    onCreateFolder(folderName, description);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full animate-scale-in">
        {/* Header */}
        <div className="relative bg-gradient-to-r from-blue-500 to-indigo-600 p-6 rounded-t-2xl">
          <div className="flex items-center gap-3 text-white">
            <div className="bg-white/20 p-2.5 rounded-xl backdrop-blur-sm">
              <FolderPlus size={24} />
            </div>
            <div>
              <h2 className="text-2xl font-bold">Create New Folder</h2>
              <p className="text-blue-100 text-sm">Organize your MPESA reports</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="absolute top-6 right-6 p-2 hover:bg-white/20 rounded-lg transition-colors text-white"
          >
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6">
          {/* Quick Date Buttons */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-3">
              📅 Quick Date Selection
            </label>
            <div className="grid grid-cols-3 gap-3">
              <button
                onClick={() => handleQuickDate(getTodayDate(), 'Today')}
                className="bg-gradient-to-br from-blue-50 to-blue-100 hover:from-blue-100 hover:to-blue-200 border-2 border-blue-200 text-blue-700 px-4 py-3 rounded-xl font-semibold transition-all duration-200 hover:scale-105 flex flex-col items-center gap-1"
              >
                <Calendar size={18} />
                <span className="text-xs">Today</span>
              </button>
              <button
                onClick={() => handleQuickDate(getYesterdayDate(), 'Yesterday')}
                className="bg-gradient-to-br from-purple-50 to-purple-100 hover:from-purple-100 hover:to-purple-200 border-2 border-purple-200 text-purple-700 px-4 py-3 rounded-xl font-semibold transition-all duration-200 hover:scale-105 flex flex-col items-center gap-1"
              >
                <Calendar size={18} />
                <span className="text-xs">Yesterday</span>
              </button>
              <button
                onClick={() => handleQuickDate(getThisWeekDate(), 'This Week')}
                className="bg-gradient-to-br from-green-50 to-green-100 hover:from-green-100 hover:to-green-200 border-2 border-green-200 text-green-700 px-4 py-3 rounded-xl font-semibold transition-all duration-200 hover:scale-105 flex flex-col items-center gap-1"
              >
                <Calendar size={18} />
                <span className="text-xs">This Week</span>
              </button>
            </div>
          </div>

          {/* Folder Name Input */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              📁 Folder Name
            </label>
            <input
              type="text"
              value={folderName}
              onChange={(e) => setFolderName(e.target.value)}
              placeholder={getTodayDate()}
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            />
            <p className="text-sm text-gray-500 mt-2">
              💡 Recommended: Use dates like "{getTodayDate()}" for easy organization
            </p>
          </div>

          {/* Description Input */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              📝 Description (Optional)
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="MPESA Reports - Today"
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="flex gap-3 p-6 bg-gray-50 rounded-b-2xl border-t border-gray-200">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-3 border-2 border-gray-300 text-gray-700 rounded-xl hover:bg-gray-100 transition-all duration-200 font-semibold"
          >
            Cancel
          </button>
          <button
            onClick={handleCreate}
            disabled={!folderName.trim()}
            className="flex-1 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white px-4 py-3 rounded-xl font-semibold transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg"
          >
            Create Folder
          </button>
        </div>
      </div>

      <style jsx>{`
        @keyframes fade-in {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }

        @keyframes scale-in {
          from {
            transform: scale(0.95);
            opacity: 0;
          }
          to {
            transform: scale(1);
            opacity: 1;
          }
        }

        .animate-fade-in {
          animation: fade-in 0.2s ease-out;
        }

        .animate-scale-in {
          animation: scale-in 0.3s ease-out;
        }
      `}</style>
    </div>
  );
};

export default NewFolderModal;
