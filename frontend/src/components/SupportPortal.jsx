import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Upload, File, Download, Trash2, Search, CheckCircle, 
  AlertCircle, Loader, Shield, Lock, FolderPlus, Calendar,
  ChevronRight, Home, Grid, List, X, Clock, Filter,
  BarChart3, User, Settings, LogOut, Folder, ChevronLeft,
  Zap, Database, Eye, RefreshCw, TrendingUp, Activity
} from 'lucide-react';
import NewFolderModal from './NewFolderModal';

const API_URL = 'http://localhost:5000/api';

// Status Badge Component
const StatusBadge = ({ status }) => {
  const statusConfig = {
    pending: { 
      color: 'bg-accent-amber/20 text-accent-amber border-accent-amber/30', 
      icon: Clock, 
      label: 'Pending' 
    },
    processing: { 
      color: 'bg-accent-blue/20 text-accent-blue border-accent-blue/30', 
      icon: RefreshCw, 
      label: 'Processing' 
    },
    completed: { 
      color: 'bg-accent-green/20 text-accent-green border-accent-green/30', 
      icon: CheckCircle, 
      label: 'Completed' 
    },
    failed: { 
      color: 'bg-accent-red/20 text-accent-red border-accent-red/30', 
      icon: AlertCircle, 
      label: 'Failed' 
    }
  };
  
  const config = statusConfig[status] || statusConfig.pending;
  const IconComponent = config.icon;
  
  return (
    <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold font-mono border ${config.color} backdrop-blur-sm`}>
      <IconComponent size={12} className={status === 'processing' ? 'animate-spin' : ''} />
      {config.label}
    </div>
  );
};

// Data Viewer Modal Component
const DataViewerModal = ({ file, data, onClose }) => {
  const [activeTab, setActiveTab] = useState('preview');
  
  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="glass-panel-strong rounded-3xl shadow-2xl max-w-4xl w-full max-h-[85vh] flex flex-col border border-white/20">
        <div className="flex items-center justify-between p-6 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-accent-cyan to-accent-blue p-2.5 rounded-xl">
              <Database className="text-white" size={20} />
            </div>
            <div>
              <h3 className="text-xl font-serif font-bold text-white">Extracted Data</h3>
              <p className="text-sm text-text-secondary truncate max-w-md">{file.original_name || file.originalName}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-lg transition-colors text-text-secondary hover:text-white">
            <X size={20} />
          </button>
        </div>
        
        <div className="flex border-b border-white/10 px-6">
          {['preview', 'raw', 'stats'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-3 font-semibold text-sm border-b-2 transition-colors font-sans ${
                activeTab === tab 
                  ? 'border-accent-cyan text-accent-cyan' 
                  : 'border-transparent text-text-secondary hover:text-white'
              }`}
            >
              {tab === 'preview' && '📊 Data Preview'}
              {tab === 'raw' && '🔍 Raw Data'}
              {tab === 'stats' && '📈 Statistics'}
            </button>
          ))}
        </div>
        
        <div className="flex-1 overflow-y-auto p-6">
          {activeTab === 'preview' && (
            <div className="space-y-4">
              {data?.extractedText && (
                <div className="glass-panel rounded-xl p-4 border border-white/10">
                  <h4 className="font-semibold text-white mb-2 flex items-center gap-2">
                    <File size={16} />
                    Extracted Text
                  </h4>
                  <div className="bg-black/30 rounded-lg p-4 text-sm text-text-secondary max-h-60 overflow-y-auto font-mono">
                    {data.extractedText.substring(0, 2000)}
                    {data.extractedText.length > 2000 && '...'}
                  </div>
                </div>
              )}
              {data?.metadata && (
                <div className="glass-panel rounded-xl p-4 border border-white/10">
                  <h4 className="font-semibold text-white mb-3 flex items-center gap-2">
                    <Database size={16} />
                    Metadata
                  </h4>
                  <div className="grid grid-cols-2 gap-3">
                    {Object.entries(data.metadata).map(([key, value]) => (
                      <div key={key} className="bg-white/5 rounded-lg p-3 border border-white/10">
                        <p className="text-xs text-text-tertiary mb-1">{key}</p>
                        <p className="text-sm font-semibold text-white break-all">
                          {typeof value === 'object' ? JSON.stringify(value) : String(value)}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
          
          {activeTab === 'raw' && (
            <div className="bg-black/50 rounded-xl p-4 overflow-x-auto border border-white/10">
              <pre className="text-accent-green text-xs font-mono">
                {JSON.stringify(data, null, 2)}
              </pre>
            </div>
          )}
          
          {activeTab === 'stats' && (
            <div className="grid grid-cols-2 gap-4">
              <div className="stat-card stat-card-cyan rounded-xl p-6">
                <Activity className="text-accent-cyan mb-3" size={24} />
                <p className="text-sm text-text-secondary mb-1 font-sans">Processing Time</p>
                <p className="text-2xl font-serif font-bold text-white">{data?.processingTime || 'N/A'}</p>
              </div>
              <div className="stat-card stat-card-green rounded-xl p-6">
                <TrendingUp className="text-accent-green mb-3" size={24} />
                <p className="text-sm text-text-secondary mb-1 font-sans">Data Size</p>
                <p className="text-2xl font-serif font-bold text-white">
                  {data?.extractedText ? `${(data.extractedText.length / 1024).toFixed(1)} KB` : 'N/A'}
                </p>
              </div>
              <div className="stat-card stat-card-purple rounded-xl p-6">
                <Database className="text-accent-purple mb-3" size={24} />
                <p className="text-sm text-text-secondary mb-1 font-sans">Data Format</p>
                <p className="text-2xl font-serif font-bold text-white">{file.extension?.toUpperCase() || 'Unknown'}</p>
              </div>
              <div className="stat-card stat-card-amber rounded-xl p-6">
                <CheckCircle className="text-accent-amber mb-3" size={24} />
                <p className="text-sm text-text-secondary mb-1 font-sans">Status</p>
                <p className="text-2xl font-serif font-bold text-white">{file.processingStatus || 'Pending'}</p>
              </div>
            </div>
          )}
        </div>
        
        <div className="flex items-center justify-between p-6 border-t border-white/10">
          <div className="text-sm text-text-secondary font-mono">
            Processed: {new Date(data?.processedAt || file.uploadedAt).toLocaleString()}
          </div>
          <button
            onClick={onClose}
            className="glass-button px-6 py-2.5 rounded-xl font-semibold text-white transition-all duration-300"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

// Folder Card Component
const FolderCard = ({ folder, onClick, isSelected, onDelete }) => {
  return (
    <div 
      onClick={() => onClick(folder)}
      className={`folder-3d glass-panel rounded-3xl p-6 cursor-pointer transition-all duration-300 border-2 ${
        isSelected 
          ? 'border-accent-cyan shadow-glow-cyan' 
          : 'border-white/10 hover:border-accent-cyan/50 hover:shadow-glow-cyan'
      }`}
    >
      <div className="text-center">
        <div className="folder-icon-3d mb-4 mx-auto w-20 h-20 bg-gradient-to-br from-accent-cyan to-accent-blue rounded-2xl flex items-center justify-center">
          <Folder className="text-white" size={40} />
        </div>
        
        <h3 className="font-serif font-bold text-white text-xl mb-2">{folder.name}</h3>
        
        <div className="text-sm text-text-secondary font-mono flex items-center justify-center gap-2 mb-3">
          <File size={14} />
          <span>{folder.fileCount} files</span>
          <span>•</span>
          <span>{folder.totalSize}</span>
        </div>
        
        <div className="inline-block px-3 py-1 rounded-full bg-white/10 text-text-secondary text-xs font-medium">
          {folder.dateLabel}
        </div>

        {onDelete && (
          <button
            onClick={(e) => { e.stopPropagation(); onDelete(folder); }}
            className="mt-3 px-3 py-1 rounded-lg bg-red-500/20 hover:bg-red-500/40 text-red-400 text-xs font-medium transition-all duration-200 flex items-center gap-1 mx-auto"
          >
            <Trash2 size={12} /> Delete Folder
          </button>
        )}
      </div>
    </div>
  );
};

// Upload Progress Component
const UploadProgress = ({ progress, fileName, status }) => {
  return (
    <div className="glass-panel rounded-xl p-4 border border-white/10 mb-3">
      <div className="flex justify-between items-center mb-2">
        <span className="font-sans font-medium text-white text-sm truncate max-w-[200px]">
          {status === 'completed' ? '✅' : status === 'failed' ? '❌' : '📤'} {fileName}
        </span>
        <span className="text-sm font-bold font-mono text-accent-cyan">{progress}%</span>
      </div>
      <div className="w-full bg-white/10 rounded-full h-2">
        <div 
          className={`h-2 rounded-full transition-all duration-300 ${
            status === 'completed' ? 'bg-accent-green' : status === 'failed' ? 'bg-accent-red' : 'bg-gradient-to-r from-accent-cyan to-accent-blue'
          }`}
          style={{ width: `${progress}%` }}
        />
      </div>
      <div className="flex justify-between mt-1 text-xs text-text-tertiary font-mono">
        <span>{status === 'uploading' ? 'Uploading...' : status === 'completed' ? 'Complete' : 'Failed'}</span>
        <span>{progress === 100 ? 'Done' : `${progress}% complete`}</span>
      </div>
    </div>
  );
};

// Helper function
const formatFileSize = (bytes) => {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
};

// File Card Component
const FileCard = ({ file, onProcess, onViewData, onDownload, onDelete, canManage }) => (
  <div className="glass-panel rounded-2xl p-5 card-tilt border-2 border-white/10 hover:border-accent-cyan/50 hover:shadow-glow-cyan transition-all duration-300">
    <div className="flex items-start gap-3 mb-4">
      <div className="bg-gradient-to-br from-accent-cyan to-accent-blue p-3 rounded-xl">
        <File className="text-white" size={20} />
      </div>
      <div className="flex-1 min-w-0">
<h4 className="font-sans font-semibold text-white truncate mb-1">{file.original_name || file.originalName}</h4>
        <p className="text-sm font-mono text-text-secondary">
          {file.extension?.toUpperCase()} • {formatFileSize(file.size)}
        </p>
      </div>
    </div>
    
    <div className="mb-4">
      <StatusBadge status={file.processingStatus || 'pending'} />
    </div>
    
    <div className="flex items-center justify-between text-sm text-text-tertiary mb-4 font-mono">
      <span>{new Date(file.uploadedAt).toLocaleDateString()}</span>
    </div>
    
    <div className="flex gap-2">
      <button 
        onClick={onDownload}
        className="glass-button p-2 hover:bg-accent-cyan/20 rounded-lg transition-colors"
        title="Download"
      >
        <Download size={16} className="text-accent-cyan" />
      </button>
      
      {canManage && (
        <>
          {file.processingStatus === 'completed' ? (
            <button
              onClick={onViewData}
              className="glass-button p-2 hover:bg-accent-green/20 rounded-lg transition-colors"
              title="View Data"
            >
              <Eye size={16} className="text-accent-green" />
            </button>
          ) : (
            <button
              onClick={onProcess}
              className="glass-button p-2 hover:bg-accent-purple/20 rounded-lg transition-colors"
              title="Process File"
              disabled={file.processingStatus === 'processing'}
            >
              <Zap size={16} className={`text-accent-purple ${file.processingStatus === 'processing' ? 'animate-spin' : ''}`} />
            </button>
          )}
          
          <button
            onClick={onDelete}
            className="glass-button p-2 hover:bg-red-500/20 rounded-lg transition-colors"
            title="Delete"
          >
            <Trash2 size={16} className="text-red-400" />
          </button>
        </>
      )}
    </div>
  </div>
);

// File Row Component
const FileRow = ({ file, onProcess, onViewData, onDownload, onDelete, canManage }) => (
  <div className="flex items-center justify-between p-4 glass-panel border border-white/10 rounded-xl hover:border-accent-cyan/40 transition-all duration-300">
    <div className="flex items-center gap-3 flex-1 min-w-0">
      <div className="bg-gradient-to-br from-accent-cyan to-accent-blue p-2 rounded-lg">
        <File className="text-white" size={18} />
      </div>
      <div className="flex-1 min-w-0">
        <h4 className="font-sans font-medium text-white truncate">{file.original_name || file.originalName}</h4>
        <p className="text-sm font-mono text-text-secondary">{file.extension?.toUpperCase()} • {formatFileSize(file.size)}</p>
      </div>
    </div>
    
    <div className="mx-4">
      <StatusBadge status={file.processingStatus || 'pending'} />
    </div>
    
    <div className="text-sm font-mono text-text-tertiary hidden md:block mr-4">
      {new Date(file.uploadedAt).toLocaleDateString()}
    </div>
    
    <div className="flex items-center gap-2">
      <button 
        onClick={onDownload}
        className="glass-button p-2 hover:bg-accent-cyan/20 rounded-lg transition-colors"
        title="Download"
      >
        <Download size={18} className="text-accent-cyan" />
      </button>
      
      {canManage && (
        <>
          {file.processingStatus === 'completed' ? (
            <button
              onClick={onViewData}
              className="glass-button p-2 hover:bg-accent-green/20 rounded-lg transition-colors"
              title="View Extracted Data"
            >
              <Eye size={18} className="text-accent-green" />
            </button>
          ) : (
            <button
              onClick={onProcess}
              className="glass-button p-2 hover:bg-accent-purple/20 rounded-lg transition-colors"
              title="Process File"
              disabled={file.processingStatus === 'processing'}
            >
              <Zap size={18} className={`text-accent-purple ${file.processingStatus === 'processing' ? 'animate-spin' : ''}`} />
            </button>
          )}
          
          <button
            onClick={onDelete}
            className="glass-button p-2 hover:bg-red-500/20 rounded-lg transition-colors"
            title="Delete"
          >
            <Trash2 size={18} className="text-red-400" />
          </button>
        </>
      )}
    </div>
  </div>
);

const SupportPortal = () => {
  const [files, setFiles] = useState([]);
  const [folders, setFolders] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [notification, setNotification] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [activeUploads, setActiveUploads] = useState([]);
  
  const [processingFiles, setProcessingFiles] = useState(new Set());
  const [selectedFileData, setSelectedFileData] = useState(null);
  const [showDataModal, setShowDataModal] = useState(false);
  const [processingStats, setProcessingStats] = useState(null);
  
  const [selectedFolder, setSelectedFolder] = useState(null);
  const [showNewFolderModal, setShowNewFolderModal] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [viewMode, setViewMode] = useState('grid');
  
  const [userAccess, setUserAccess] = useState({
    canUpload: false,
    isInternal: false,
    isLoading: true,
    error: null,
    clientIP: null,
    userType: null,
    networkInfo: null
  });

  const [stats, setStats] = useState({
    todayFiles: 0,
    todaySize: '0 MB',
    weekFiles: 0,
    weekSize: '0 MB',
    totalFolders: 0,
    lastUpload: 'None'
  });

  useEffect(() => {
    checkUserAccess();
    fetchFolders();
    fetchDashboardStats();
    fetchProcessingStats();
  }, []);

  useEffect(() => {
    if (selectedFolder) {
      fetchFilesInFolder(selectedFolder.id);
    } else {
      fetchAllFiles();
    }
  }, [selectedFolder]);

  useEffect(() => {
    const interval = setInterval(() => {
      fetchProcessingStats();
      fetchDashboardStats();
      if (processingFiles.size > 0) {
        refreshFileStatuses();
      }
    }, 5000);
    return () => clearInterval(interval);
  }, [processingFiles]);

  const checkUserAccess = async () => {
    try {
      const response = await axios.get(`${API_URL}/access`);
      if (response.data.success) {
        setUserAccess({
          canUpload: response.data.canUpload,
          isInternal: response.data.isInternal,
          userType: response.data.userType,
          clientIP: response.data.clientIP,
          networkInfo: response.data.networkInfo,
          isLoading: false,
          error: null
        });
      }
    } catch (error) {
      setUserAccess({
        canUpload: false,
        isInternal: false,
        isLoading: false,
        error: error.response?.data?.message || 'Access check failed'
      });
    }
  };

  const fetchProcessingStats = async () => {
    try {
      const response = await axios.get(`${API_URL}/process/stats`);
      if (response.data.success) {
        setProcessingStats(response.data.stats);
      }
    } catch (error) {
      console.error('Error fetching processing stats:', error);
    }
  };

  const refreshFileStatuses = async () => {
    try {
      if (selectedFolder) {
        await fetchFilesInFolder(selectedFolder.id);
      } else {
        await fetchAllFiles();
      }
    } catch (error) {
      console.error('Error refreshing file statuses:', error);
    }
  };

  const processFile = async (fileId) => {
    if (!userAccess.canUpload) {
      showNotification('Processing requires full access', 'error');
      return;
    }

    setProcessingFiles(prev => new Set(prev).add(fileId));
    
    try {
      const response = await axios.post(`${API_URL}/process/${fileId}`);
      
      if (response.data.success) {
        showNotification('Processing started successfully!', 'success');
        setFiles(prev => prev.map(f => 
          f.id === fileId ? { ...f, processingStatus: 'processing' } : f
        ));
        fetchProcessingStats();
      }
    } catch (error) {
      console.error('Processing error:', error);
      showNotification(error.response?.data?.error || 'Failed to start processing', 'error');
      setProcessingFiles(prev => {
        const newSet = new Set(prev);
        newSet.delete(fileId);
        return newSet;
      });
    }
  };

  const viewFileData = async (file) => {
    try {
      const response = await axios.get(`${API_URL}/data/${file.id}`);
      
      if (response.data.success) {
        setSelectedFileData({ file, data: response.data.data });
        setShowDataModal(true);
      } else {
        showNotification('No data available for this file', 'error');
      }
    } catch (error) {
      console.error('Error fetching file data:', error);
      showNotification('Failed to load file data', 'error');
    }
  };

  const batchProcess = async () => {
    if (!userAccess.canUpload) {
      showNotification('Batch processing requires full access', 'error');
      return;
    }

    const pendingFiles = files.filter(f => 
      !f.processingStatus || f.processingStatus === 'pending'
    );

    if (pendingFiles.length === 0) {
      showNotification('No pending files to process', 'error');
      return;
    }

    try {
      const fileIds = pendingFiles.map(f => f.id);
      const response = await axios.post(`${API_URL}/process/batch`, { fileIds });
      
      if (response.data.success) {
        showNotification(`Started processing ${response.data.processed} files!`, 'success');
        setFiles(prev => prev.map(f => 
          fileIds.includes(f.id) ? { ...f, processingStatus: 'processing' } : f
        ));
        fetchProcessingStats();
      }
    } catch (error) {
      console.error('Batch processing error:', error);
      showNotification('Failed to start batch processing', 'error');
    }
  };

  const fetchFolders = async () => {
    try {
      const response = await axios.get(`${API_URL}/folders`);
      if (response.data.success) {
        setFolders(response.data.folders.map(folder => ({
          ...folder,
          dateLabel: getDateLabel(folder.name)
        })));
      }
    } catch (error) {
      console.error('Error fetching folders:', error);
    }
  };

  const fetchDashboardStats = async () => {
    try {
      const response = await axios.get(`${API_URL}/stats`);
      if (response.data.success) {
        setStats(response.data.stats);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const fetchAllFiles = async () => {
    try {
      setIsLoading(true);
      const response = await axios.get(`${API_URL}/files`);
      if (response.data.success) {
        setFiles(response.data.files);
      }
    } catch (error) {
      console.error('Error fetching files:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchFilesInFolder = async (folderId) => {
    try {
      setIsLoading(true);
      const response = await axios.get(`${API_URL}/folders/${folderId}/files`);
      if (response.data.success) {
        setFiles(response.data.files);
      }
    } catch (error) {
      console.error('Error fetching folder files:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getDateLabel = (folderName) => {
    if (folderName === getTodayDate()) return 'Today';
    if (folderName === getYesterdayDate()) return 'Yesterday';
    
    const date = new Date(folderName);
    if (!isNaN(date.getTime())) {
      const diffDays = Math.floor((new Date() - date) / (1000 * 60 * 60 * 24));
      if (diffDays < 7) return `${diffDays} days ago`;
    }
    
    return folderName;
  };

  const getTodayDate = () => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  };

  const getYesterdayDate = () => {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    return yesterday.toISOString().split('T')[0];
  };

  const createNewFolder = async (folderName, description) => {
    const nameToUse = folderName || newFolderName || getTodayDate();
    const descToUse = description || `MPESA Reports - ${nameToUse}`;
    
    if (!nameToUse.trim()) {
      showNotification('Please enter a folder name', 'error');
      return;
    }

    try {
      const response = await axios.post(`${API_URL}/folders`, {
        name: nameToUse,
        description: descToUse
      });

      if (response.data.success) {
        showNotification('Folder created successfully!', 'success');
        setShowNewFolderModal(false);
        setNewFolderName('');
        fetchFolders();
        
        if (response.data.folder) {
          setSelectedFolder(response.data.folder);
        }
      }
    } catch (error) {
      showNotification('Failed to create folder', 'error');
    }
  };

  const uploadFile = async (file) => {
  if (!userAccess.canUpload) {
    showNotification('Upload permission required', 'error');
    return;
  }

  const uploadId = Date.now().toString();
  const newUpload = {
    id: uploadId,
    name: file.name,
    size: file.size,
    status: 'uploading',
    progress: 0
  };

  setActiveUploads(prev => [...prev, newUpload]);

  try {
    // 1. AUTO-FOLDER LOGIC: Determine target folder
    let targetFolderId = selectedFolder?.id;

    if (!targetFolderId) {
      const todayStr = getTodayDate();
      // Look for an existing folder for today
      const todayFolder = folders.find(f => f.name === todayStr);
      
      if (todayFolder) {
        targetFolderId = todayFolder.id;
      } else {
        // Create today's folder if it doesn't exist
        const folderRes = await axios.post(`${API_URL}/folders`, {
          name: todayStr,
          description: `MPESA Reports - ${todayStr}`
        });
        if (folderRes.data.success) {
          targetFolderId = folderRes.data.folder.id;
          fetchFolders(); // Refresh folder list in UI
        }
      }
    }

    // 2. UPLOAD LOGIC
    const formData = new FormData();
    formData.append('files', file);
    formData.append('folderId', targetFolderId);

    const response = await axios.post(`${API_URL}/upload`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: (progressEvent) => {
        const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        setActiveUploads(prev => prev.map(upload => 
          upload.id === uploadId ? { ...upload, progress: percentCompleted } : upload
        ));
      }
    });

    if (response.data.success) {
      setActiveUploads(prev => prev.map(upload => 
        upload.id === uploadId ? { ...upload, status: 'completed', progress: 100 } : upload
      ));

      const uploadedFile = response.data.files?.[0];
      if (uploadedFile) {
        setFiles(prev => [uploadedFile, ...prev]);
        
        // 3. AUTO-PROCESS LOGIC: Trigger processing immediately
        processFile(uploadedFile.id); 
      }

      showNotification(`${file.name} uploaded and processing started!`, 'success');
      fetchDashboardStats();

      setTimeout(() => {
        setActiveUploads(prev => prev.filter(u => u.id !== uploadId));
      }, 3000);
    }
  } catch (error) {
    setActiveUploads(prev => prev.map(upload => 
      upload.id === uploadId ? { ...upload, status: 'failed', progress: 0 } : upload
    ));
    showNotification(`Error: ${error.response?.data?.message || 'Upload failed'}`, 'error');
  }
};

  const handleFileUpload = async (event) => {
    const selectedFiles = Array.from(event.target.files);
    for (const file of selectedFiles) {
      await uploadFile(file);
    }
    event.target.value = '';
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    if (userAccess.canUpload) {
      setIsDragging(true);
    }
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = async (e) => {
    e.preventDefault();
    setIsDragging(false);
    
    if (!userAccess.canUpload) {
      showNotification('Upload permission required', 'error');
      return;
    }
    
    const droppedFiles = Array.from(e.dataTransfer.files);
    for (const file of droppedFiles) {
      await uploadFile(file);
    }
  };

  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  const downloadFile = async (fileId, fileName) => {
    try {
      const response = await axios.get(`${API_URL}/download/${fileId}`, {
        responseType: 'blob'
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', fileName);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      showNotification(`Downloading ${fileName}...`, 'success');
    } catch (error) {
      console.error('Download error:', error);
      showNotification('Failed to download file', 'error');
    }
  };

  const deleteFolder = async (folder) => {
    if (!window.confirm(`Delete folder "${folder.name}" and all its files?`)) {
      return;
    }
    try {
      const response = await axios.delete(`${API_URL}/folders/${folder.id}`);
      if (response.data.success) {
        setFolders(prev => prev.filter(f => f.id !== folder.id));
        if (selectedFolder?.id === folder.id) setSelectedFolder(null);
        showNotification(`Folder "${folder.name}" deleted`, 'success');
        fetchDashboardStats();
      }
    } catch (error) {
      console.error('Delete folder error:', error);
      showNotification('Failed to delete folder', 'error');
    }
  };

  const deleteFile = async (fileId, fileName) => {
    if (!userAccess.canUpload) {
      showNotification('Delete permission required', 'error');
      return;
    }

    if (!window.confirm(`Delete "${fileName}"?`)) {
      return;
    }

    try {
      const response = await axios.delete(`${API_URL}/files/${fileId}`);
      
      if (response.data.success) {
        setFiles(prev => prev.filter(f => f.id !== fileId));
        showNotification('File deleted successfully', 'success');
        fetchDashboardStats();
      }
    } catch (error) {
      console.error('Delete error:', error);
      showNotification('Failed to delete file', 'error');
    }
  };

  // Access Denied screen
  if (userAccess.error?.includes('BLOCKED') && !userAccess.isLoading) {
    return (
      <div className="min-h-screen cosmic-bg flex items-center justify-center p-4">
        <div className="glass-panel-strong max-w-md w-full rounded-3xl shadow-2xl p-8 text-center border border-white/20">
          <div className="bg-red-500/20 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 border border-red-500/30">
            <Lock className="text-red-400" size={32} />
          </div>
          <h2 className="text-2xl font-serif font-bold text-white mb-2">Access Denied</h2>
          <p className="text-text-secondary mb-4 font-sans">{userAccess.error}</p>
          <div className="bg-white/5 rounded-xl p-4 text-left border border-white/10">
            <p className="text-sm text-text-secondary mb-2 font-mono"><strong className="text-white">Your IP:</strong> {userAccess.clientIP}</p>
            <p className="text-sm text-text-secondary font-mono"><strong className="text-white">Required:</strong> Internal network access</p>
          </div>
        </div>
      </div>
    );
  }
  console.log("DEBUG: Current Files State:", files);
  console.log("DEBUG: Search Term:", searchTerm);
  console.log("DEBUG: Selected Folder:", selectedFolder);
  console.log("FILES IN STATE:", files);
  console.log("SEARCH STRING:", searchTerm);
  return (
    <div className="min-h-screen cosmic-bg">
      {/* Navigation */}
      <nav className="nav-header px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-accent-cyan to-accent-blue w-12 h-12 rounded-2xl flex items-center justify-center animate-float">
              <Folder className="text-white" size={28} />
            </div>
            <div>
              <h1 className="text-3xl font-serif font-bold gradient-text text-glow">
                Support Portal
              </h1>
              <p className="text-sm text-text-secondary font-sans">Upload & process CSV files</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            {userAccess.isLoading ? (
              <div className="flex items-center gap-2 text-text-secondary">
                <Loader className="animate-spin" size={16} />
                <span className="text-sm font-sans">Checking...</span>
              </div>
            ) : userAccess.canUpload ? (
              <div className="flex items-center gap-2 bg-accent-green/20 text-accent-green px-4 py-2 rounded-full border border-accent-green/30">
                <Shield size={16} />
                <span className="font-semibold text-sm font-sans">Full Access</span>
              </div>
            ) : (
              <div className="flex items-center gap-2 bg-white/10 text-text-secondary px-4 py-2 rounded-full border border-white/20">
                <Lock size={16} />
                <span className="font-semibold text-sm font-sans">View Only</span>
              </div>
            )}
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-6 py-8">

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Card 1 - Today's Uploads */}
          <div className="stat-card stat-card-cyan stagger-item">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-text-secondary font-sans mb-2">Today's Uploads</p>
                <p className="text-4xl font-serif font-bold text-white">{stats.todayFiles}</p>
                <p className="text-sm font-mono text-accent-cyan mt-1">{stats.todaySize}</p>
              </div>
              <div className="bg-gradient-to-br from-accent-cyan to-accent-blue p-4 rounded-2xl animate-float">
                <Clock className="text-white" size={28} />
              </div>
            </div>
          </div>

          {/* Card 2 - This Week */}
          <div className="stat-card stat-card-green stagger-item">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-text-secondary font-sans mb-2">This Week</p>
                <p className="text-4xl font-serif font-bold text-white">{stats.weekFiles}</p>
                <p className="text-sm font-mono text-accent-green mt-1">{stats.weekSize}</p>
              </div>
              <div className="bg-gradient-to-br from-accent-green to-emerald-500 p-4 rounded-2xl animate-float">
                <Calendar className="text-white" size={28} />
              </div>
            </div>
          </div>

          {/* Card 3 - Processed Files */}
          <div className="stat-card stat-card-purple stagger-item">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-text-secondary font-sans mb-2">Processed Files</p>
                <p className="text-4xl font-serif font-bold text-white">
                  {processingStats?.completed || 0}
                </p>
                <p className="text-sm font-mono text-accent-purple mt-1">
                  {processingStats?.pending || 0} pending
                </p>
              </div>
              <div className="bg-gradient-to-br from-accent-purple to-pink-500 p-4 rounded-2xl animate-float">
                <Zap className="text-white" size={28} />
              </div>
            </div>
          </div>

          {/* Card 4 - Processing */}
          <div className="stat-card stat-card-amber stagger-item">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-text-secondary font-sans mb-2">Processing</p>
                <p className="text-4xl font-serif font-bold text-white">
                  {processingStats?.processing || 0}
                </p>
                <p className="text-sm font-mono text-accent-amber mt-1">Active tasks</p>
              </div>
              <div className="bg-gradient-to-br from-accent-amber to-orange-500 p-4 rounded-2xl">
                <RefreshCw className={`text-white ${processingStats?.processing > 0 ? 'animate-spin' : 'animate-float'}`} size={28} />
              </div>
            </div>
            {processingStats?.processing > 0 && (
              <div className="audio-wave mt-3">
                <div className="wave-bar"></div>
                <div className="wave-bar"></div>
                <div className="wave-bar"></div>
                <div className="wave-bar"></div>
                <div className="wave-bar"></div>
              </div>
            )}
          </div>
        </div>

        {/* Upload Zone - shown when no folder selected */}
        {userAccess.canUpload && !selectedFolder && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            {/* Left Panel - Single/Multiple Files */}
            <div 
              className={`upload-zone p-12 ${isDragging ? 'drag-over' : ''}`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            >
              <div className="text-center">
                <div className="inline-flex items-center justify-center w-24 h-24 bg-gradient-to-br from-accent-cyan to-accent-blue rounded-3xl mb-6 upload-icon animate-float">
                  <Upload className="text-white" size={40} />
                </div>
                
                <h2 className="text-2xl font-serif font-bold text-white mb-2">Drop CSV Files</h2>
                <p className="text-text-secondary font-sans mb-6">
                  or click to browse
                </p>
                
                <label className="inline-block">
                  <input
                    type="file"
                    multiple
                    onChange={handleFileUpload}
                    className="hidden"
                    accept=".csv,.pdf,.txt,.jpg,.jpeg,.png,.gif,.doc,.docx,.xls,.xlsx,.zip"
                  />
                  <span className="glass-button px-6 py-3 rounded-xl cursor-pointer transition-all duration-300 inline-flex items-center gap-2 text-white font-semibold">
                    <Upload size={18} />
                    Select Files
                  </span>
                </label>
                
                <p className="text-xs font-mono text-text-tertiary mt-4">
                  CSV, PDF, XLSX • Max 10MB
                </p>

                <div className="mt-4 text-xs text-text-tertiary flex items-center justify-center gap-4 font-mono">
                  <span className="flex items-center gap-1">
                    <Shield size={12} className="text-accent-green" />
                    Secure
                  </span>
                  <span className="flex items-center gap-1">
                    <Lock size={12} className="text-accent-cyan" />
                    Internal only
                  </span>
                  <span className="bg-white/10 px-2 py-0.5 rounded text-xs">
                    IP: {userAccess.clientIP || '127.0.0.1'}
                  </span>
                </div>
              </div>
            </div>

            {/* Right Panel - Bulk Folder Upload */}
            <div className="upload-zone p-12">
              <div className="text-center">
                <div className="inline-flex items-center justify-center w-24 h-24 bg-gradient-to-br from-accent-green to-emerald-500 rounded-3xl mb-6 animate-float">
                  <FolderPlus className="text-white" size={40} />
                </div>
                
                <h2 className="text-2xl font-serif font-bold text-white mb-2">Bulk Upload</h2>
                <p className="text-text-secondary font-sans mb-6">
                  Drop entire folder
                </p>
                
                <label
                  className="glass-button px-6 py-3 rounded-xl cursor-pointer transition-all duration-300 inline-flex items-center gap-2 text-white font-semibold"
                >
                  <input
                    type="file"
                    multiple
                    webkitdirectory=""
                    className="hidden"
                    onChange={(e) => {
                      const files = Array.from(e.target.files);
                      if (files.length === 0) return;
                      const dataTransfer = new DataTransfer();
                      files.forEach(f => dataTransfer.items.add(f));
                      const fakeEvent = { target: { files: dataTransfer.files } };
                      handleFileSelect(fakeEvent);
                    }}
                  />
                  <FolderPlus size={18} />
                  Upload to Today's Folder
                </label>
                
                <p className="text-xs font-mono text-text-tertiary mt-4">
                  Auto-organize by date
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Processing Section */}
        {userAccess.canUpload && files.length > 0 && (
          <div className="glass-panel-strong rounded-3xl p-6 mb-8 border-2 border-accent-purple/30 hover:border-accent-purple/50 transition-all duration-300 shadow-glow-purple">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="bg-gradient-to-br from-accent-purple to-pink-500 p-4 rounded-2xl animate-pulse-glow">
                  <Zap className="text-white" size={28} />
                </div>
                <div>
                  <h3 className="text-2xl font-serif font-bold text-white mb-1">File Processing</h3>
                  <p className="text-text-secondary font-sans">Extract data from your CSV reports</p>
                </div>
              </div>
              
              <button
                onClick={batchProcess}
                className="glass-button px-6 py-3 rounded-xl font-semibold text-white flex items-center gap-2 hover:shadow-glow-purple transition-all duration-300"
              >
                <Zap size={20} />
                <span className="font-sans">Process All Pending Files</span>
              </button>
            </div>
          </div>
        )}

        {/* Folders Section */}
        <div className="glass-panel rounded-3xl border border-white/10 p-6 mb-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-serif font-bold text-white flex items-center gap-2">
                <Folder className="text-accent-cyan" size={24} />
                MPESA Reports Folders
                {selectedFolder && (
                  <ChevronRight className="text-text-tertiary mx-2" size={20} />
                )}
              </h2>
              <p className="text-text-secondary font-sans">Organized by date for easy access</p>
            </div>
            
            <div className="flex items-center gap-3">
              {selectedFolder && (
                <button
                  onClick={() => setSelectedFolder(null)}
                  className="flex items-center gap-2 text-text-secondary hover:text-white px-4 py-2 hover:bg-white/10 rounded-xl transition-colors font-sans"
                >
                  <ChevronLeft size={18} />
                  Back to All
                </button>
              )}
              
              {userAccess.canUpload && (
                <button
                  onClick={() => setShowNewFolderModal(true)}
                  className="glass-button px-4 py-2.5 rounded-xl font-semibold text-white flex items-center gap-2 transition-all duration-300 hover:shadow-glow-cyan"
                >
                  <FolderPlus size={18} />
                  <span className="font-sans">New Folder</span>
                </button>
              )}
            </div>
          </div>

          {!selectedFolder ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {folders.map(folder => (
                <FolderCard
                  key={folder.id}
                  folder={folder}
                  onClick={setSelectedFolder}
                  isSelected={selectedFolder?.id === folder.id}
                  onDelete={deleteFolder}
                />
              ))}
              
              {folders.length === 0 && (
                <div className="col-span-full text-center py-12">
                  <Folder className="mx-auto mb-4 text-text-tertiary" size={48} />
                  <h3 className="text-lg font-serif font-medium text-text-secondary mb-2">No folders yet</h3>
                  <p className="text-text-tertiary font-sans mb-6">Create your first folder to organize MPESA reports</p>
                  {userAccess.canUpload && (
                    <button
                      onClick={() => setShowNewFolderModal(true)}
                      className="glass-button px-6 py-3 rounded-xl font-semibold text-white inline-flex items-center gap-2"
                    >
                      <FolderPlus size={18} />
                      Create First Folder
                    </button>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="mb-6">
              <div className="glass-panel border border-accent-cyan/30 rounded-2xl p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="bg-gradient-to-br from-accent-cyan to-accent-blue p-3 rounded-xl">
                      <Folder className="text-white" size={32} />
                    </div>
                    <div>
                      <h3 className="text-xl font-serif font-bold text-white">{selectedFolder.name}</h3>
                      <p className="text-text-secondary font-sans">MPESA Reports • {selectedFolder.fileCount || 0} files</p>
                    </div>
                  </div>
                  <div className="text-sm text-text-tertiary font-mono">
                    Created: {new Date(selectedFolder.createdAt).toLocaleDateString()}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Active Uploads */}
        {activeUploads.length > 0 && (
          <div className="glass-panel rounded-3xl border border-white/10 p-6 mb-8">
            <h3 className="text-lg font-serif font-bold text-white mb-4 flex items-center gap-2">
              <Upload className="text-accent-cyan" size={20} />
              Active Uploads ({activeUploads.length})
            </h3>
            <div className="space-y-3">
              {activeUploads.map(upload => (
                <UploadProgress
                  key={upload.id}
                  progress={upload.progress}
                  fileName={upload.name}
                  status={upload.status}
                />
              ))}
            </div>
          </div>
        )}

        {/* Files Section */}
        <div className="glass-panel rounded-3xl border border-white/10 p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-serif font-bold text-white flex items-center gap-2">
                <File className="text-accent-cyan" size={24} />
                {selectedFolder ? `Files in "${selectedFolder.name}"` : 'All Files'}
                <span className="text-text-secondary font-sans font-normal text-lg">({files.length})</span>
              </h2>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-text-tertiary" size={18} />
                <input
                  type="text"
                  placeholder="Search files..."
                  className="pl-10 pr-4 py-2 bg-white/5 border border-white/20 rounded-xl text-white placeholder-text-tertiary focus:outline-none focus:ring-2 focus:ring-accent-cyan/50 focus:border-accent-cyan/50 font-mono text-sm transition-all"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              
              <div className="flex border border-white/20 rounded-xl overflow-hidden">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 transition-colors ${viewMode === 'grid' ? 'bg-accent-cyan/20 text-accent-cyan' : 'text-text-secondary hover:bg-white/10'}`}
                >
                  <Grid size={18} />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-2 transition-colors ${viewMode === 'list' ? 'bg-accent-cyan/20 text-accent-cyan' : 'text-text-secondary hover:bg-white/10'}`}
                >
                  <List size={18} />
                </button>
              </div>
            </div>
          </div>

          {isLoading ? (
            <div className="text-center py-12">
              <Loader className="mx-auto mb-4 text-accent-cyan animate-spin" size={32} />
              <p className="text-text-secondary font-sans">Loading files...</p>
            </div>
          ) : files.length === 0 ? (
            <div className="text-center py-12">
              <File className="mx-auto mb-4 text-text-tertiary" size={48} />
              <h3 className="text-lg font-serif font-medium text-text-secondary mb-2">No files found</h3>
              <p className="text-text-tertiary font-sans">
                {selectedFolder 
                  ? 'Upload files to this folder to see them here'
                  : 'No files available. Create a folder and upload files.'
                }
              </p>
            </div>
          ) : viewMode === 'grid' ? (
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
  {files
    .filter(f => {
      // Look for original_name (database) OR originalName (fallback)
      const fileName = f.original_name || f.original_name || f.originalName || "";
      return fileName.toLowerCase().includes(searchTerm.toLowerCase());
    })
    .map(file => (
      <FileCard 
        key={file.id} 
        file={file} 
        // Ensure we pass the correct name for display and actions
        onProcess={() => processFile(file.id)}
        onViewData={() => viewFileData(file)}
        onDownload={() => downloadFile(file.id, file.original_name || file.originalName)}
        onDelete={() => deleteFile(file.id, file.original_name || file.originalName)}
        canManage={userAccess.canUpload}
      />
    ))}
</div>
          ) : (
           <div className="space-y-3">
  {files
    .filter(f => {
      const fileName = f.original_name || f.original_name || f.originalName || "";
      return fileName.toLowerCase().includes(searchTerm.toLowerCase());
    })
    .map(file => (
      <FileRow 
        key={file.id} 
        file={file}
        onProcess={() => processFile(file.id)}
        onViewData={() => viewFileData(file)}
        onDownload={() => downloadFile(file.id, file.original_name || file.originalName)}
        onDelete={() => deleteFile(file.id, file.original_name || file.originalName)}
        canManage={userAccess.canUpload}
      />
    ))}
</div>
          )}
        </div>
      </div>

      {/* Modals */}
      <NewFolderModal
        isOpen={showNewFolderModal}
        onClose={() => {
          setShowNewFolderModal(false);
          setNewFolderName("");
        }}
        onCreateFolder={createNewFolder}
        defaultName={newFolderName}
      />

      {showDataModal && selectedFileData && (
        <DataViewerModal
          file={selectedFileData.file}
          data={selectedFileData.data}
          onClose={() => {
            setShowDataModal(false);
            setSelectedFileData(null);
          }}
        />
      )}

      {/* Notification Toast */}
      {notification && (
        <div className={`fixed bottom-4 right-4 z-50 px-4 py-3 rounded-xl shadow-lg flex items-center gap-2 animate-slide-up border ${
          notification.type === 'success' 
            ? 'bg-accent-green/20 border-accent-green/40 text-accent-green' 
            : 'bg-red-500/20 border-red-500/40 text-red-400'
        } backdrop-blur-md`}>
          {notification.type === 'success' ? (
            <CheckCircle size={20} />
          ) : (
            <AlertCircle size={20} />
          )}
          <span className="font-sans font-medium">{notification.message}</span>
        </div>
      )}
    </div>
  );
};

export default SupportPortal;
