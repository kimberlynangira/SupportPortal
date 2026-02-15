// src/components/Dashboard/StorageMeter.jsx
import { Database, HardDrive, Cloud } from 'lucide-react';

const StorageMeter = () => {
  const storageItems = [
    {
      name: 'Document Files',
      used: '4.2 GB',
      total: '10 GB',
      percentage: 42,
      color: 'bg-blue-500',
      icon: FileText
    },
    {
      name: 'Media Files',
      used: '2.8 GB',
      total: '10 GB',
      percentage: 28,
      color: 'bg-purple-500',
      icon: HardDrive
    },
    {
      name: 'Archive Files',
      used: '1.5 GB',
      total: '10 GB',
      percentage: 15,
      color: 'bg-green-500',
      icon: Database
    },
    {
      name: 'System Files',
      used: '0.8 GB',
      total: '10 GB',
      percentage: 8,
      color: 'bg-gray-500',
      icon: Cloud
    }
  ];

  return (
    <div className="bg-white rounded-xl border shadow-sm p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Storage Overview</h3>
          <p className="text-gray-600">Total: 10 GB • Used: 9.3 GB (93%)</p>
        </div>
        <Database className="w-8 h-8 text-blue-500" />
      </div>

      <div className="space-y-6">
        {storageItems.map((item, index) => (
          <div key={index} className="space-y-2">
            <div className="flex justify-between text-sm">
              <div className="flex items-center">
                <item.icon className="w-4 h-4 mr-2 text-gray-400" />
                <span className="font-medium text-gray-700">{item.name}</span>
              </div>
              <div className="text-gray-600">
                <span className="font-semibold">{item.used}</span>
                <span className="mx-1">/</span>
                <span>{item.total}</span>
              </div>
            </div>
            
            <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full ${item.color} transition-all duration-500`}
                style={{ width: `${item.percentage}%` }}
              />
            </div>
            
            <div className="flex justify-between text-xs text-gray-500">
              <span>{item.percentage}% used</span>
              <span>{10 - item.percentage}% free</span>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 pt-6 border-t">
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-600">Internal Network Storage</span>
          <span className="text-sm font-medium text-green-600">Secure ✓</span>
        </div>
      </div>
    </div>
  );
};

export default StorageMeter;
