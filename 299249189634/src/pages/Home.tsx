import { useContext } from 'react';
import { AuthContext } from '../contexts/authContext';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const Home = () => {
  const { isAuthenticated } = useContext(AuthContext);
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-gray-900 dark:to-blue-900 flex flex-col">
      {/* 导航栏 */}
      <header className="bg-white dark:bg-gray-800 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-semibold text-gray-900 dark:text-white">
                文创产品出入库管理系统
              </h1>
            </div>
            <div className="flex items-center">
              {isAuthenticated ? (
                <Link 
                  to="/dashboard" 
                  className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300 font-medium"
                >
                  进入系统
                </Link>
              ) : (
                <Link 
                  to="/login" 
                  className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300 font-medium"
                >
                  登录
                </Link>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* 主要内容 */}
      <main className="flex-grow flex flex-col items-center justify-center px-4 py-12 text-center">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="max-w-3xl mx-auto"
        >
          <div className="w-24 h-24 bg-blue-100 dark:bg-blue-900/50 rounded-full flex items-center justify-center mx-auto mb-8">
            <i className="fa fa-warehouse text-blue-600 dark:text-blue-400 text-4xl"></i>
          </div>
          
          <h2 className="text-4xl font-extrabold text-gray-900 dark:text-white mb-4">
            文创产品出入库管理系统
          </h2>
          
          <p className="text-lg text-gray-600 dark:text-gray-300 mb-8 max-w-2xl mx-auto">
            高效管理文创产品的入库、出库流程，提供完整的记录跟踪和通知提醒功能，确保库存管理的准确性和可追溯性。
          </p>
          
          <div className="flex flex-wrap justify-center gap-4">
            {isAuthenticated ? (
              <motion.Link
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                to="/dashboard"
                className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-xl shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all"
              >
                <i className="fa fa-tachometer-alt mr-2"></i> 进入控制面板
              </motion.Link>
            ) : (
              <>
                <motion.Link
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  to="/login"
                  className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-xl shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all"
                >
                  <i className="fa fa-sign-in-alt mr-2"></i> 登录系统
                </motion.Link>
                
                <motion.a
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  href="#features"
                  className="inline-flex items-center px-6 py-3 border border-gray-300 dark:border-gray-600 shadow-sm text-base font-medium rounded-xl text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all"
                >
                  <i className="fa fa-info-circle mr-2"></i> 了解更多
                </motion.a>
              </>
            )}
          </div>
        </motion.div>
        
        {/* 特性展示 */}
        <section id="features" className="mt-24 w-full max-w-6xl mx-auto">
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-12">系统特性</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <motion.div
              whileHover={{ y: -5 }}
              className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 border-t-4 border-blue-500"
            >
              <div className="bg-blue-100 dark:bg-blue-900/50 w-12 h-12 rounded-full flex items-center justify-center mb-4">
                <i className="fa fa-box-open text-blue-600 dark:text-blue-400 text-xl"></i>
              </div>
              <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">产品管理</h4>
              <p className="text-gray-600 dark:text-gray-300">
                全面管理文创产品信息，支持图片上传、分类管理和价格设置，方便快速查找和更新产品数据。
              </p>
            </motion.div>
            
            <motion.div
              whileHover={{ y: -5 }}
              className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 border-t-4 border-green-500"
            >
              <div className="bg-green-100 dark:bg-green-900/50 w-12 h-12 rounded-full flex items-center justify-center mb-4">
                <i className="fa fa-exchange-alt text-green-600 dark:text-green-400 text-xl"></i>
              </div>
              <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">出入库管理</h4>
              <p className="text-gray-600 dark:text-gray-300">
                规范化的入库出库流程，详细记录每一笔操作，包括时间、数量、操作人和相关凭证，确保库存准确。
              </p>
            </motion.div>
            
            <motion.div
              whileHover={{ y: -5 }}
              className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 border-t-4 border-purple-500"
            >
              <div className="bg-purple-100 dark:bg-purple-900/50 w-12 h-12 rounded-full flex items-center justify-center mb-4">
                <i className="fa fa-bell text-purple-600 dark:text-purple-400 text-xl"></i>
              </div>
              <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">通知提醒</h4>
              <p className="text-gray-600 dark:text-gray-300">
                实时的通知提醒系统，记录所有操作的详细信息，支持审批流程，确保管理人员及时了解库存动态。
              </p>
            </motion.div>
          </div>
        </section>
      </main>

      {/* 页脚 */}
      <footer className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-gray-500 dark:text-gray-400 text-sm">
            © {new Date().getFullYear()} 文创产品出入库管理系统 | 版权所有
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Home;