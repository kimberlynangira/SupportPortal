// src/components/Dashboard/RecentActivity.jsx
import { CheckCircle, XCircle, Clock, Upload, Download, AlertCircle } from 'lucide-react';

const RecentActivity = ({ activities }) => {
  const sampleActivities = [
    {
      id: 1,
      type: 'upload',
      title: 'test.txt uploaded successfully',
      description: 'File size: 31 B • Type: Text',
      time: '30 minutes ago',
      status: 'success',
      icon: Upload
    },
    {
      id: 2,
      type: 'download',
      title: 'ORG_776611_UtilityAccount_All_20260119173234.xlsx downloaded',
      description: 'Downloaded by InternalUser',
      time: '1 hour ago',
      status: 'success',
      icon: Download
    },
    {
      id: 3,
      type: 'warning',
      title: 'Network connection unstable',
      description: 'Upload may take longer than usual',
      time: '2 hours ago',
      status: 'warning',
      icon: AlertCircle
    },
    {
      id: 4,
      type: 'error',
      title: 'Upload failed: large_file.zip',
      description: 'File exceeds 10MB limit',
      time: '3 hours ago',
      status: 'error',
      icon: XCircle
    },
    {
      id: 5,
      type: 'info',
      title: 'System maintenance scheduled',
      description: 'Sunday, 2:00 AM - 4:00 AM',
      time: '1 day ago',
      status: 'info',
      icon: Clock
    }
  ];

  const getStatusColor = (status) => {
    const colors = {
      success: 'text-green-500 bg-green-50',
      error: 'text-red-500 bg-red-50',
      warning: 'text-yellow-500 bg-yellow-50',
      info: 'text-blue-500 bg-blue-50'
    };
    return colors[status] || 'text-gray-500 bg-gray-50';
  };

  const getStatusIcon = (status) => {
    const icons = {
      success: CheckCircle,
      error: XCircle,
      warning: AlertCircle,
      info: Clock
    };
    return icons[status] || Clock;
  };

  return (
    <div className="bg-white rounded-xl border shadow-sm p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900">Recent Activity</h3>
        <button className="text-sm text-blue-600 hover:text-blue-800 font-medium">
          View All →
        </button>
      </div>

      <div className="space-y-4">
        {sampleActivities.map((activity) => {
          const StatusIcon = getStatusIcon(activity.status);
          const statusColor = getStatusColor(activity.status);
          
          return (
            <div key={activity.id} className="flex items-start p-4 hover:bg-gray-50 rounded-lg transition">
              <div className={`p-2 rounded-lg mr-4 ${statusColor}`}>
                <StatusIcon className="w-5 h-5" />
              </div>
              
              <div className="flex-1">
                <div className="flex justify-between">
                  <h4 className="font-medium text-gray-900">{activity.title}</h4>
                  <span className="text-sm text-gray-500">{activity.time}</span>
                </div>
                <p className="text-sm text-gray-600 mt-1">{activity.description}</p>
                
                {activity.status === 'error' && (
                  <button className="mt-2 text-sm text-red-600 hover:text-red-800 font-medium">
                    Try again
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-6 pt-6 border-t">
        <div className="flex items-center text-sm text-gray-600">
          <AlertCircle className="w-4 h-4 mr-2" />
          All activity is logged and monitored for security purposes
        </div>
      </div>
    </div>
  );
};

export default RecentActivity;
