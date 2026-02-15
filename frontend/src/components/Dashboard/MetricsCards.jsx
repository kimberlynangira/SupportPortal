// src/components/Dashboard/MetricsCards.jsx
import { FileText, Clock, AlertCircle, Database, CheckCircle } from 'lucide-react';

const MetricsCards = ({ stats }) => {
  const metrics = [
    {
      title: 'Total Files',
      value: stats?.totalFiles || '0',
      icon: FileText,
      color: 'bg-blue-500',
      trend: '+12%',
      description: 'Internal files stored'
    },
    {
      title: 'Pending Uploads',
      value: stats?.pendingUploads || '0',
      icon: Clock,
      color: 'bg-yellow-500',
      trend: '+3',
      description: 'Awaiting processing'
    },
    {
      title: 'Storage Used',
      value: stats?.storageUsed || '0 GB',
      icon: Database,
      color: 'bg-purple-500',
      trend: '30%',
      description: 'Of 10GB total'
    },
    {
      title: 'Active Uploads',
      value: stats?.activeUploads || '0',
      icon: CheckCircle,
      color: 'bg-green-500',
      trend: '↗︎ 5',
      description: 'Currently uploading'
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {metrics.map((metric, index) => (
        <div key={index} className="bg-white rounded-xl border shadow-sm p-6 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <div className={`p-3 rounded-lg ${metric.color} bg-opacity-10`}>
              <metric.icon className={`w-6 h-6 ${metric.color.replace('bg-', 'text-')}`} />
            </div>
            <span className="text-sm font-medium text-green-600 bg-green-50 px-2 py-1 rounded">
              {metric.trend}
            </span>
          </div>
          <h3 className="text-2xl font-bold text-gray-900 mb-1">{metric.value}</h3>
          <p className="text-gray-700 font-medium mb-1">{metric.title}</p>
          <p className="text-sm text-gray-500">{metric.description}</p>
        </div>
      ))}
    </div>
  );
};

export default MetricsCards;
