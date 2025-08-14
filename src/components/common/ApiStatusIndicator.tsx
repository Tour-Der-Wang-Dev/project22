import React, { useState, useEffect } from 'react';
import { apiStatusManager, ApiStatusInfo } from '../../utils/apiStatus';

interface ApiStatusIndicatorProps {
  className?: string;
  showDetails?: boolean;
}

export function ApiStatusIndicator({ className = '', showDetails = false }: ApiStatusIndicatorProps) {
  const [status, setStatus] = useState<ApiStatusInfo>(apiStatusManager.getAyrshareStatus());
  const [showTooltip, setShowTooltip] = useState(false);

  useEffect(() => {
    // Update status every 30 seconds
    const interval = setInterval(() => {
      setStatus(apiStatusManager.getAyrshareStatus());
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  const statusColor = apiStatusManager.getStatusColor(status.status);
  const statusIcon = apiStatusManager.getStatusIcon(status.status);
  const statusMessage = apiStatusManager.getStatusMessage(status.status);

  if (!showDetails) {
    return (
      <div 
        className={`relative inline-flex items-center ${className}`}
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
      >
        <span className={`text-sm ${statusColor}`}>
          {statusIcon}
        </span>
        
        {showTooltip && (
          <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-gray-900 text-white text-xs rounded-lg whitespace-nowrap z-10">
            {statusMessage}
            <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-gray-900"></div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={`bg-white rounded-lg shadow-sm border p-4 ${className}`}>
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-medium text-gray-900">Social Media Service</h3>
        <span className={`text-sm font-medium ${statusColor}`}>
          {statusIcon} {status.status.charAt(0).toUpperCase() + status.status.slice(1)}
        </span>
      </div>

      <p className="text-sm text-gray-600 mb-4">{status.message}</p>

      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="text-gray-500">Post Publishing</span>
          <span className={status.features.posting ? 'text-green-500' : 'text-red-500'}>
            {status.features.posting ? '✅' : '❌'}
          </span>
        </div>
        
        <div className="flex items-center justify-between text-xs">
          <span className="text-gray-500">Trending Topics</span>
          <span className={status.features.trending ? 'text-green-500' : 'text-yellow-500'}>
            {status.features.trending ? '✅' : '⚠️'}
          </span>
        </div>
        
        <div className="flex items-center justify-between text-xs">
          <span className="text-gray-500">Analytics</span>
          <span className={status.features.analytics ? 'text-green-500' : 'text-yellow-500'}>
            {status.features.analytics ? '✅' : '⚠️'}
          </span>
        </div>
        
        <div className="flex items-center justify-between text-xs">
          <span className="text-gray-500">Post History</span>
          <span className={status.features.history ? 'text-green-500' : 'text-yellow-500'}>
            {status.features.history ? '��' : '⚠️'}
          </span>
        </div>
      </div>

      <div className="mt-3 pt-3 border-t border-gray-100">
        <p className="text-xs text-gray-400">
          Last checked: {new Date(status.lastChecked).toLocaleTimeString()}
        </p>
      </div>

      {status.status === 'limited' && (
        <div className="mt-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
          <p className="text-xs text-yellow-800">
            Some features require a higher Ayrshare plan. Sample data is being used for unavailable features.
          </p>
        </div>
      )}
    </div>
  );
}

// Simplified status badge for headers/navigation
export function ApiStatusBadge({ className = '' }: { className?: string }) {
  const [status, setStatus] = useState(apiStatusManager.getAyrshareStatus());

  useEffect(() => {
    const interval = setInterval(() => {
      setStatus(apiStatusManager.getAyrshareStatus());
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  const statusColor = status.status === 'connected' ? 'bg-green-500' : 
                     status.status === 'limited' ? 'bg-yellow-500' : 'bg-red-500';

  return (
    <div className={`flex items-center space-x-2 ${className}`}>
      <div className={`w-2 h-2 rounded-full ${statusColor}`}></div>
      <span className="text-xs text-gray-500">
        {status.status === 'connected' ? 'Connected' :
         status.status === 'limited' ? 'Limited' : 'Offline'}
      </span>
    </div>
  );
}
