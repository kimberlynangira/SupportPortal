import React, { useState } from 'react';
import { Upload, File, Download, Trash2, Search, CheckCircle, AlertCircle } from 'lucide-react';

const SupportPortal = () => {
  // This is our "memory" - where we keep track of uploaded files
  const [files, setFiles] = useState([
    {
      id: 1,
      name: 'customer-complaint-2024.pdf',
      size: '2.4 MB',
      uploadedBy: 'Sarah Johnson',
      uploadedAt: '2024-01-15 10:30 AM',
      type: 'application/pdf'
    },
    {
      id: 2,
      name: 'bug-report-screenshot.png',
      size: '856 KB',
      uploadedBy: 'Mike Chen',
      uploadedAt: '2024-01-15 11:45 AM',
      type: 'image/png'
    },
    {
      id: 3,
      name: 'system-logs.txt',
      size: '124 KB',
      uploadedBy: 'Emma Davis',
      uploadedAt: '2024-01-15 02:15 PM',
      type: 'text/plain'
    }
  ]);

  const [searchTerm, setSearchTerm] = useState('');
  const [notification, setNotification] = useState(null);
  const [isDragging, setIsDragging] = useState(false);

  // Show a success or error message
  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  // Handle file upload (simulated)
  const handleFileUpload = (event) => {
    const selectedFiles = Array.from(event.target.files);
    
    selectedFiles.forEach(file => {
      const newFile = {
        id: Date.now() + Math.random(), // Unique ID
        name: file.name,
        size: formatFileSize(file.size),
        uploadedBy: 'Current User',
        uploadedAt: new Date().toLocaleString(),
        type: file.type
      };
      
      setFiles(prev => [newFile, ...prev]);
      showNotification(`${file.name} uploaded successfully!`);
    });
    
    // Reset the input
    event.target.value = '';
  };

  // Handle drag and drop
  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    
    const droppedFiles = Array.from(e.dataTransfer.files);
    
    droppedFiles.forEach(file => {
      const newFile = {
        id: Date.now() + Math.random(),
        name: file.name,
        size: formatFileSize(file.size),
        uploadedBy: 'Current User',
        uploadedAt: new Date().toLocaleString(),
        type: file.type
      };
      
      setFiles(prev => [newFile, ...prev]);
    });
    
    showNotification(`${droppedFiles.length} file(s) uploaded successfully!`);
  };

  // Delete a file
  const handleDelete = (id, fileName) => {
    setFiles(prev => prev.filter(file => file.id !== id));
    showNotification(`${fileName} deleted successfully!`, 'success');
  };

  // Download file (simulated)
  const handleDownload = (fileName) => {
    showNotification(`Downloading ${fileName}...`, 'success');
  };

  // Format file size
  const formatFileSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  // Get file icon based on type
  const getFileIcon = (type) => {
    if (type.includes('pdf')) return '📄';
    if (type.includes('image')) return '🖼️';
    if (type.includes('text')) return '📝';
    if (type.includes('zip')) return '🗜️';
    return '📎';
  };

  // Filter files based on search
  const filteredFiles = files.filter(file =>
    file.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    file.uploadedBy.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
      {/* Notification */}
      {notification && (
        <div className={`fixed top-4 right-4 z-50 flex items-center gap-2 px-4 py-3 rounded-lg shadow-lg animate-slide-in ${
          notification.type === 'success' ? 'bg-green-500' : 'bg-red-500'
        } text-white`}>
          {notification.type === 'success' ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
          <span>{notification.message}</span>
        </div>
      )}

      {/* Header */}
      <div className="max-w-6xl mx-auto">
        <div className="bg-white rounded-2xl shadow-xl p-8 mb-6">
          <div className="flex items-center justify-between mb-2">
            <h1 className="text-4xl font-bold text-gray-800">Support Portal</h1>
            <div className="bg-indigo-100 px-4 py-2 rounded-full">
              <span className="text-indigo-700 font-semibold">{files.length} Files</span>
            </div>
          </div>
          <p className="text-gray-600">Upload and manage your support files</p>
        </div>

        {/* Upload Section */}
        <div className="bg-white rounded-2xl shadow-xl p-8 mb-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center gap-2">
            <Upload className="text-indigo-600" />
            Upload Files
          </h2>
          
          <div
            className={`border-3 border-dashed rounded-xl p-12 text-center transition-all ${
              isDragging 
                ? 'border-indigo-500 bg-indigo-50' 
                : 'border-gray-300 hover:border-indigo-400 hover:bg-gray-50'
            }`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <Upload className="mx-auto mb-4 text-gray-400" size={48} />
            <p className="text-lg text-gray-700 mb-2">
              Drag and drop files here, or click to browse
            </p>
            <p className="text-sm text-gray-500 mb-4">
              Support for PDF, images, text files, and more
            </p>
            <label className="inline-block">
              <input
                type="file"
                multiple
                onChange={handleFileUpload}
                className="hidden"
              />
              <span className="bg-indigo-600 text-white px-6 py-3 rounded-lg cursor-pointer hover:bg-indigo-700 transition-colors inline-block font-semibold">
                Choose Files
              </span>
            </label>
          </div>
        </div>

        {/* Search Bar */}
        <div className="bg-white rounded-2xl shadow-xl p-6 mb-6">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search files by name or uploader..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-indigo-500 transition-colors"
            />
          </div>
        </div>

        {/* Files List */}
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
            <File className="text-indigo-600" />
            Uploaded Files ({filteredFiles.length})
          </h2>

          {filteredFiles.length === 0 ? (
            <div className="text-center py-12">
              <File className="mx-auto mb-4 text-gray-300" size={64} />
              <p className="text-gray-500 text-lg">
                {searchTerm ? 'No files match your search' : 'No files uploaded yet'}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredFiles.map(file => (
                <div
                  key={file.id}
                  className="border-2 border-gray-200 rounded-xl p-6 hover:border-indigo-300 hover:shadow-md transition-all"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4 flex-1">
                      <div className="text-4xl">{getFileIcon(file.type)}</div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-lg text-gray-800 mb-1">
                          {file.name}
                        </h3>
                        <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                          <span>📦 {file.size}</span>
                          <span>👤 {file.uploadedBy}</span>
                          <span>🕐 {file.uploadedAt}</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleDownload(file.name)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        title="Download"
                      >
                        <Download size={20} />
                      </button>
                      <button
                        onClick={() => handleDelete(file.id, file.name)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Delete"
                      >
                        <Trash2 size={20} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SupportPortal;