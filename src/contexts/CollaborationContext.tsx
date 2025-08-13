import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  status: 'online' | 'offline' | 'away';
  lastSeen?: string;
}

interface Activity {
  id: string;
  userId: string;
  userName: string;
  type: 'idea_created' | 'idea_updated' | 'event_created' | 'event_updated' | 'comment_added';
  description: string;
  targetId?: string;
  targetTitle?: string;
  timestamp: string;
}

interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  timestamp: string;
  read: boolean;
  actionUrl?: string;
}

interface CollaborationContextType {
  currentUser: User | null;
  onlineUsers: User[];
  recentActivity: Activity[];
  notifications: Notification[];
  setCurrentUser: (user: User) => void;
  addActivity: (activity: Omit<Activity, 'id' | 'timestamp'>) => void;
  addNotification: (notification: Omit<Notification, 'id' | 'timestamp' | 'read'>) => void;
  markNotificationAsRead: (notificationId: string) => void;
  clearNotifications: () => void;
  simulateCollaboration: () => void;
}

const CollaborationContext = createContext<CollaborationContextType | undefined>(undefined);

export const useCollaboration = () => {
  const context = useContext(CollaborationContext);
  if (!context) {
    throw new Error('useCollaboration must be used within a CollaborationProvider');
  }
  return context;
};

interface CollaborationProviderProps {
  children: ReactNode;
}

export const CollaborationProvider: React.FC<CollaborationProviderProps> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [onlineUsers, setOnlineUsers] = useState<User[]>([]);
  const [recentActivity, setRecentActivity] = useState<Activity[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);

  // Initialize current user and load data
  useEffect(() => {
    // Set up current user
    const defaultUser: User = {
      id: 'current-user',
      name: 'Sarah Chen',
      email: 'sarah@company.com',
      avatar: 'https://images.pexels.com/photos/415829/pexels-photo-415829.jpeg?auto=compress&cs=tinysrgb&w=100',
      status: 'online',
    };
    setCurrentUser(defaultUser);

    // Load initial data from localStorage
    loadStoredData();

    // Set up mock online users
    setOnlineUsers([
      {
        id: 'user-1',
        name: 'Alex Johnson',
        email: 'alex@company.com',
        avatar: 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=100',
        status: 'online',
      },
      {
        id: 'user-2',
        name: 'Maria Rodriguez',
        email: 'maria@company.com',
        avatar: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=100',
        status: 'away',
        lastSeen: new Date(Date.now() - 300000).toISOString(), // 5 minutes ago
      },
      {
        id: 'user-3',
        name: 'David Kim',
        email: 'david@company.com',
        avatar: 'https://images.pexels.com/photos/91227/pexels-photo-91227.jpeg?auto=compress&cs=tinysrgb&w=100',
        status: 'online',
      },
    ]);

    // Simulate real-time updates
    const interval = setInterval(simulateRealTimeUpdates, 30000); // Every 30 seconds
    return () => clearInterval(interval);
  }, []);

  // Load stored data from localStorage
  const loadStoredData = () => {
    try {
      const storedActivity = localStorage.getItem('collaboration_activity');
      const storedNotifications = localStorage.getItem('collaboration_notifications');

      if (storedActivity) {
        setRecentActivity(JSON.parse(storedActivity));
      }
      if (storedNotifications) {
        setNotifications(JSON.parse(storedNotifications));
      }
    } catch (error) {
      console.error('Failed to load stored collaboration data:', error);
    }
  };

  // Save data to localStorage
  const saveDataToStorage = (key: string, data: any) => {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch (error) {
      console.error('Failed to save collaboration data:', error);
    }
  };

  const addActivity = (activityData: Omit<Activity, 'id' | 'timestamp'>) => {
    const newActivity: Activity = {
      ...activityData,
      id: `activity-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date().toISOString(),
    };

    setRecentActivity(prev => {
      const updated = [newActivity, ...prev].slice(0, 50); // Keep last 50 activities
      saveDataToStorage('collaboration_activity', updated);
      return updated;
    });

    // Create notification for other users
    if (activityData.userId !== currentUser?.id) {
      addNotification({
        title: 'New Activity',
        message: activityData.description,
        type: 'info',
      });
    }
  };

  const addNotification = (notificationData: Omit<Notification, 'id' | 'timestamp' | 'read'>) => {
    const newNotification: Notification = {
      ...notificationData,
      id: `notification-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date().toISOString(),
      read: false,
    };

    setNotifications(prev => {
      const updated = [newNotification, ...prev].slice(0, 20); // Keep last 20 notifications
      saveDataToStorage('collaboration_notifications', updated);
      return updated;
    });
  };

  const markNotificationAsRead = (notificationId: string) => {
    setNotifications(prev => {
      const updated = prev.map(notification =>
        notification.id === notificationId
          ? { ...notification, read: true }
          : notification
      );
      saveDataToStorage('collaboration_notifications', updated);
      return updated;
    });
  };

  const clearNotifications = () => {
    setNotifications([]);
    localStorage.removeItem('collaboration_notifications');
  };

  const simulateRealTimeUpdates = () => {
    const activities = [
      {
        userId: 'user-1',
        userName: 'Alex Johnson',
        type: 'idea_updated' as const,
        description: 'Updated idea status to "In Review"',
        targetTitle: 'AI Content Strategy',
      },
      {
        userId: 'user-2',
        userName: 'Maria Rodriguez',
        type: 'event_created' as const,
        description: 'Created new team meeting for next week',
        targetTitle: 'Weekly Content Review',
      },
      {
        userId: 'user-3',
        userName: 'David Kim',
        type: 'comment_added' as const,
        description: 'Added feedback on quarterly content plan',
        targetTitle: 'Q1 Content Strategy',
      },
    ];

    const randomActivity = activities[Math.floor(Math.random() * activities.length)];
    addActivity(randomActivity);
  };

  const simulateCollaboration = () => {
    // Simulate various collaboration activities
    const mockActivities = [
      {
        userId: 'user-1',
        userName: 'Alex Johnson',
        type: 'idea_created' as const,
        description: 'Created new content idea about sustainable marketing',
        targetTitle: 'Sustainable Marketing Trends',
      },
      {
        userId: 'user-2',
        userName: 'Maria Rodriguez',
        type: 'event_updated' as const,
        description: 'Rescheduled content review meeting',
        targetTitle: 'Content Review Meeting',
      },
      {
        userId: 'user-3',
        userName: 'David Kim',
        type: 'idea_updated' as const,
        description: 'Updated idea priority to high',
        targetTitle: 'Remote Work Guide',
      },
    ];

    mockActivities.forEach((activity, index) => {
      setTimeout(() => addActivity(activity), index * 1000);
    });

    // Add some notifications
    setTimeout(() => {
      addNotification({
        title: 'Team Update',
        message: 'New content guidelines have been published',
        type: 'success',
        actionUrl: '/strategy',
      });
    }, 2000);

    setTimeout(() => {
      addNotification({
        title: 'Deadline Reminder',
        message: 'Blog post draft due tomorrow',
        type: 'warning',
        actionUrl: '/calendar',
      });
    }, 3000);
  };

  const value: CollaborationContextType = {
    currentUser,
    onlineUsers,
    recentActivity,
    notifications,
    setCurrentUser,
    addActivity,
    addNotification,
    markNotificationAsRead,
    clearNotifications,
    simulateCollaboration,
  };

  return (
    <CollaborationContext.Provider value={value}>
      {children}
    </CollaborationContext.Provider>
  );
};
