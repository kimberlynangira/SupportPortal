import React from 'react';
import { Folder, File, Calendar } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

const FolderCard = ({ folder, onClick, isSelected }) => {
  // Format the date properly
  const formatDate = (dateString) => {
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) {
        return 'Invalid Date';
      }
      
      const now = new Date();
      const diffTime = Math.abs(now - date);
      const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
      
      if (diffDays === 0) return 'Today';
      if (diffDays === 1) return 'Yesterday';
      if (diffDays < 7) return `${diffDays} days ago`;
      
      return date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric',
        year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
      });
    } catch {
      return 'Recent';
    }
  };

  // Format created_at date
  const formatCreatedDate = (createdAt) => {
    if (!createdAt) return 'Recently';
    
    try {
      const date = new Date(createdAt);
      if (isNaN(date.getTime())) return 'Recently';
      
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return 'Recently';
    }
  };

  return (
    <Card
      onClick={() => onClick(folder)}
      className={`
        group relative overflow-hidden cursor-pointer
        transition-all duration-300 ease-out
        hover:scale-[1.02] hover:shadow-xl
        ${isSelected 
          ? 'ring-2 ring-blue-500 shadow-lg' 
          : 'hover:shadow-md'
        }
      `}
    >
      {/* Liquid Glass Effect Background */}
      <div className={`
        absolute inset-0 
        bg-gradient-to-br from-white/80 to-gray-50/80
        backdrop-blur-xl
        ${isSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}
        transition-opacity duration-300
      `} />
      
      {/* Animated Border Glow */}
      <div className={`
        absolute inset-0 
        bg-gradient-to-r from-blue-500/20 via-purple-500/20 to-pink-500/20
        opacity-0 group-hover:opacity-100
        blur-xl
        transition-opacity duration-500
      `} />

      {/* Content */}
      <div className="relative p-6 space-y-4">
        {/* Icon Section */}
        <div className="flex items-center justify-between">
          <div className={`
            w-14 h-14 rounded-2xl 
            flex items-center justify-center
            transition-all duration-300
            ${isSelected 
              ? 'bg-gradient-to-br from-blue-500 to-blue-600 shadow-lg shadow-blue-500/30' 
              : 'bg-gradient-to-br from-blue-100 to-blue-50 group-hover:from-blue-500 group-hover:to-blue-600'
            }
          `}>
            <Folder 
              className={`
                transition-colors duration-300
                ${isSelected 
                  ? 'text-white' 
                  : 'text-blue-600 group-hover:text-white'
                }
              `} 
              size={28} 
            />
          </div>

          {/* Date Badge */}
          <Badge 
            variant="secondary" 
            className="backdrop-blur-sm bg-white/60 border-gray-200/50"
          >
            <Calendar size={12} className="mr-1" />
            {formatDate(folder.name)}
          </Badge>
        </div>

        {/* Folder Name */}
        <div>
          <h3 className="font-semibold text-gray-900 text-lg mb-1 truncate">
            {folder.description || folder.name}
          </h3>
          <p className="text-sm text-gray-500 truncate">
            {folder.name}
          </p>
        </div>

        {/* Stats Row */}
        <div className="flex items-center justify-between pt-2 border-t border-gray-100">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <File size={14} className="text-gray-400" />
            <span className="font-medium">{folder.fileCount || 0}</span>
            <span className="text-gray-400">files</span>
          </div>
          
          {folder.totalSize && (
            <span className="text-sm font-medium text-gray-500">
              {folder.totalSize}
            </span>
          )}
        </div>

        {/* Created Date */}
        <div className="text-xs text-gray-400 pt-1">
          Created: {formatCreatedDate(folder.created_at)}
        </div>
      </div>

      {/* Selection Indicator */}
      {isSelected && (
        <div className="absolute top-3 right-3 w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center shadow-lg">
          <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
      )}
    </Card>
  );
};

export default FolderCard;
