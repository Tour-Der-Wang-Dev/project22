// API Status Utility for User Feedback
export type ApiStatus = 'connected' | 'limited' | 'offline' | 'error';

export interface ApiStatusInfo {
  status: ApiStatus;
  message: string;
  lastChecked: string;
  features: {
    posting: boolean;
    trending: boolean;
    analytics: boolean;
    history: boolean;
  };
}

class ApiStatusManager {
  private ayrshareStatus: ApiStatusInfo = {
    status: 'connected',
    message: 'All features available',
    lastChecked: new Date().toISOString(),
    features: {
      posting: true,
      trending: true,
      analytics: true,
      history: true,
    },
  };

  updateAyrshareStatus(endpoint: string, isAvailable: boolean, error?: string): void {
    this.ayrshareStatus.lastChecked = new Date().toISOString();

    // Update specific feature availability
    switch (endpoint) {
      case '/trending':
        this.ayrshareStatus.features.trending = isAvailable;
        break;
      case '/history':
        this.ayrshareStatus.features.history = isAvailable;
        break;
      case '/analytics':
        this.ayrshareStatus.features.analytics = isAvailable;
        break;
      case '/post':
        this.ayrshareStatus.features.posting = isAvailable;
        break;
    }

    // Determine overall status
    const features = this.ayrshareStatus.features;
    if (features.posting && features.trending && features.analytics && features.history) {
      this.ayrshareStatus.status = 'connected';
      this.ayrshareStatus.message = 'All features available';
    } else if (features.posting) {
      this.ayrshareStatus.status = 'limited';
      const unavailable = [];
      if (!features.trending) unavailable.push('trending topics');
      if (!features.analytics) unavailable.push('analytics');
      if (!features.history) unavailable.push('post history');
      this.ayrshareStatus.message = `Limited plan - ${unavailable.join(', ')} not available`;
    } else {
      this.ayrshareStatus.status = 'offline';
      this.ayrshareStatus.message = error || 'Service unavailable';
    }
  }

  getAyrshareStatus(): ApiStatusInfo {
    return { ...this.ayrshareStatus };
  }

  getStatusColor(status: ApiStatus): string {
    switch (status) {
      case 'connected':
        return 'text-green-500';
      case 'limited':
        return 'text-yellow-500';
      case 'offline':
        return 'text-red-500';
      case 'error':
        return 'text-red-600';
      default:
        return 'text-gray-500';
    }
  }

  getStatusIcon(status: ApiStatus): string {
    switch (status) {
      case 'connected':
        return '✅';
      case 'limited':
        return '⚠️';
      case 'offline':
        return '🔴';
      case 'error':
        return '❌';
      default:
        return '⚪';
    }
  }

  getStatusMessage(status: ApiStatus): string {
    switch (status) {
      case 'connected':
        return 'All social media features are available';
      case 'limited':
        return 'Some features may not be available with your current plan';
      case 'offline':
        return 'Social media service is temporarily unavailable';
      case 'error':
        return 'There was an error connecting to social media services';
      default:
        return 'Checking social media service status...';
    }
  }

  // Create user-friendly error messages for the UI
  createUserMessage(endpoint: string, error: string): string {
    if (error.includes('403') || error.includes('forbidden')) {
      switch (endpoint) {
        case '/trending':
          return 'Trending topics feature requires a higher plan. Using sample data instead.';
        case '/analytics':
          return 'Advanced analytics require a premium plan. Basic metrics are still available.';
        case '/history':
          return 'Extended post history requires a higher plan. Recent posts are still visible.';
        default:
          return 'This feature is not available with your current plan.';
      }
    }

    if (error.includes('404') || error.includes('not found')) {
      return 'This feature is currently being updated. Please try again later.';
    }

    if (error.includes('500') || error.includes('server error')) {
      return 'Service is temporarily experiencing issues. Please try again in a few minutes.';
    }

    if (error.includes('429') || error.includes('rate limit')) {
      return 'You\'ve reached your usage limit. Please wait a moment before trying again.';
    }

    return 'Unable to connect to social media service. Using offline functionality.';
  }
}

export const apiStatusManager = new ApiStatusManager();

// Utility function to check if a feature should show fallback notice
export function shouldShowFallbackNotice(endpoint: string): boolean {
  const status = apiStatusManager.getAyrshareStatus();
  
  switch (endpoint) {
    case '/trending':
      return !status.features.trending;
    case '/analytics':
      return !status.features.analytics;
    case '/history':
      return !status.features.history;
    default:
      return false;
  }
}

// Create toast notifications for API status changes
export function createApiStatusToast(endpoint: string, error: string): {
  type: 'info' | 'warning' | 'error';
  title: string;
  message: string;
} {
  const userMessage = apiStatusManager.createUserMessage(endpoint, error);
  
  if (error.includes('403')) {
    return {
      type: 'info',
      title: 'Feature Not Available',
      message: userMessage,
    };
  }
  
  if (error.includes('500') || error.includes('429')) {
    return {
      type: 'warning',
      title: 'Service Temporarily Unavailable',
      message: userMessage,
    };
  }
  
  return {
    type: 'error',
    title: 'Connection Error',
    message: userMessage,
  };
}
