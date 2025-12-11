import { useState, useContext, useEffect } from 'react';
import { AuthContext } from '../contexts/authContext';
import { mockNotifications } from '../lib/mockData';
import { Notification } from '../models/types';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

const Notifications = () => {
  const { user } = useContext(AuthContext);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [viewMode, setViewMode] = useState<'all' | 'unread'>('all');
  const [selectedNotification, setSelectedNotification] = useState<Notification | null>(null);
  
  useEffect(() => {
    setNotifications(mockNotifications);
  }, []);
  
  // 过滤通知
  const filteredNotifications = notifications.filter(notification => {
    if (viewMode === 'all') return true;
    return !notification.read;
  });
  
  // 标记为已读
  const markAsRead = (notificationId: string) => {
    setNotifications(prev => 
      prev.map(notification => 
        notification.id === notificationId
          ? { ...notification, read: true }
          : notification
      )
    );
    
    toast.success('通知已标记为已读');
  };
  
  // 标记所有为已读
  const markAllAsRead = () => {
    setNotifications(prev => 
      prev.map(notification => ({ ...notification, read: true }))
    );
    
    toast.success('所有通知已标记为已读');
  };
  
  // 删除通知
  const deleteNotification = (notificationId: string) => {
    setNotifications(prev => 
      prev.filter(notification => notification.id !== notificationId)
    );
    
    toast.success('通知已删除');
    
    // 如果正在查看的通知被删除，则关闭详情
    if (selectedNotification && selectedNotification.id === notificationId) {
      setSelectedNotification(null);
    }
  };
  
  // 查看通知详情
  const viewNotificationDetail = (notification: Notification) => {
    setSelectedNotification(notification);
    
    // 如果是未读通知，标记为已读
    if (!notification.read) {
      markAsRead(notification.id);
    }
  };
  
  // 获取通知图标
  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'success':
        return <i className="fa fa-check-circle text-green-500"></i>;
      case 'warning':
        return <i className="fa fa-exclamation-triangle text-yellow-500"></i>;
      case 'error':
        return <i className="fa fa-times-circle text-red-500"></i>;
      default:
        return <i className="fa fa-info-circle text-blue-500"></i>;
    }
  };
  
  // 获取通知类型对应的文本
  const getNotificationTypeText = (type: string) => {
    switch (type) {
      case 'success':
        return '成功';
      case 'warning':
        return '警告';
      case 'error':
        return '错误';
      default:
        return '信息';
    }
  };

  if (!user) {
    return <div className="text-center text-gray-500 mt-10">请先登录</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <header className="bg-white dark:bg-gray-800 shadow-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-semibold text-gray-900 dark:text-white">
                通知中心
              </h1>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* 通知列表 */}
          <div className="lg:col-span-2">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 md:mb-0">
                  通知列表
                </h2>
                
                <div className="flex space-x-4">
                  <div className="flex space-x-2">
                    <button
                      onClick={() => setViewMode('all')}
                      className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                        viewMode === 'all'
                          ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                          : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                      }`}
                    >
                      全部
                    </button>
                    <button
                      onClick={() => setViewMode('unread')}
                      className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                        viewMode === 'unread'
                          ? 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200'
                          : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                      }`}
                    >
                      未读
                    </button>
                  </div>
                  
                  <button
                    onClick={markAllAsRead}
                    className="text-sm text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
                  >
                    <i className="fa fa-check-double mr-1"></i> 全部标记为已读
                  </button>
                </div>
              </div>
              
              <div className="space-y-4">
                {filteredNotifications.length === 0 ? (
                  <div className="py-10 flex flex-col items-center justify-center text-center">
                    <i className="fa fa-bell-slash text-4xl text-gray-300 dark:text-gray-600 mb-4"></i>
                    <p className="text-gray-500 dark:text-gray-400">
                      {viewMode === 'unread' ? '没有未读通知' : '暂无通知'}
                    </p>
                  </div>
                ) : (
                  filteredNotifications.map(notification => (
                    <motion.div
                      key={notification.id}
                      whileHover={{ scale: 1.01 }}
                      className={`p-4 rounded-xl border ${
                        !notification.read
                          ? 'border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-900/20'
                          : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700/50'
                      } cursor-pointer transition-all`}
                      onClick={() => viewNotificationDetail(notification)}
                    >
                      <div className="flex items-start">
                        <div className="flex-shrink-0 mt-0.5">
                          {getNotificationIcon(notification.type)}
                        </div>
                        <div className="ml-4 flex-grow">
                          <div className="flex justify-between">
                            <h3 className="text-sm font-medium text-gray-900 dark:text-white">
                              {notification.title}
                            </h3>
                            <span className="text-xs text-gray-500 dark:text-gray-400">
                              {new Date(notification.createdAt).toLocaleString('zh-CN', {
                                month: '2-digit',
                                day: '2-digit',
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </span>
                          </div>
                          <p className="mt-1 text-sm text-gray-600 dark:text-gray-300 line-clamp-1">
                            {notification.message}
                          </p>
                          <div className="mt-2 flex justify-between items-center">
                            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                              notification.type === 'success'
                                ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                                : notification.type === 'warning'
                                ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                                : notification.type === 'error'
                                ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                                : 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                            }`}>
                              {getNotificationTypeText(notification.type)}
                            </span>
                            {!notification.read && (
                              <span className="inline-block w-2 h-2 bg-blue-500 rounded-full"></span>
                            )}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))
                )}
              </div>
            </div>
          </div>
          
          {/* 通知详情 */}
          <div className="lg:col-span-1">
            {selectedNotification ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 sticky top-24"
              >
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">通知详情</h2>
                
                <div className="space-y-4">
                  <div>
                    <div className="flex items-center">
                      <div className="flex-shrink-0">
                        {getNotificationIcon(selectedNotification.type)}
                      </div>
                      <h3 className="ml-2 text-base font-medium text-gray-900 dark:text-white">
                        {selectedNotification.title}
                      </h3>
                    </div>
                  </div>
                  
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-300">
                      {selectedNotification.message}
                    </p>
                  </div>
                  
                  <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                    <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400">
                      <span>
                        创建人：{selectedNotification.createdByName}
                      </span>
                      <span>
                        {new Date(selectedNotification.createdAt).toLocaleString('zh-CN', {
                          year: 'numeric',
                          month: '2-digit',
                          day: '2-digit',
                          hour: '2-digit',
                          minute: '2-digit',
                          second: '2-digit'
                        })}
                      </span>
                    </div>
                  </div>
                  
                  {selectedNotification.relatedId && (
                    <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                      <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">相关记录ID：{selectedNotification.relatedId}</p>
                      <button className="inline-flex items-center px-3 py-1.5 border border-gray-300 dark:border-gray-600 shadow-sm text-xs font-medium rounded-lg text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors">
                        <i className="fa fa-external-link-alt mr-1"></i> 查看相关记录
                      </button>
                    </div>
                  )}
                </div>
                
                <div className="mt-6 pt-4 border-t border-gray-200 dark:border-gray-700 flex space-x-3">
                  <button
                    onClick={() => setSelectedNotification(null)}
                    className="flex-1 inline-flex justify-center items-center px-4 py-2 border border-gray-300 dark:border-gray-600 shadow-sm text-sm font-medium rounded-xl text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
                  >
                    <i className="fa fa-arrow-left mr-2"></i> 返回列表
                  </button>
                  <button
                    onClick={() => deleteNotification(selectedNotification.id)}
                    className="inline-flex justify-center items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-xl text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-colors"
                  >
                    <i className="fa fa-trash mr-2"></i> 删除
                  </button>
                </div>
              </motion.div>
            ) : (
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-10 flex flex-col items-center justify-center text-center sticky top-24">
                <i className="fa fa-inbox text-4xl text-gray-300 dark:text-gray-600 mb-4"></i>
                <p className="text-gray-500 dark:text-gray-400">选择一条通知查看详情</p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default Notifications;