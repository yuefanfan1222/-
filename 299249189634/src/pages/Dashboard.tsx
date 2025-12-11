import { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../contexts/authContext';
import { mockInventoryRecords, mockNotifications, mockProducts } from '../lib/mockData';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';

const Dashboard = () => {
  const { user, logout } = useContext(AuthContext);
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalInventory: 0,
    pendingApprovals: 0,
    unreadNotifications: 0
  });
  
  // 图表数据
  const [chartData, setChartData] = useState<any[]>([]);
  const [categoryData, setCategoryData] = useState<any[]>([]);
  
  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

  useEffect(() => {
    // 计算统计数据
    const totalProducts = mockProducts.length;
    
    // 计算库存总量（简化计算，实际应该基于所有出入库记录）
    const totalInventory = mockProducts.reduce((sum, product) => {
      const inRecords = mockInventoryRecords.filter(r => 
        r.productId === product.id && r.type === 'in' && r.status === 'approved'
      );
      const outRecords = mockInventoryRecords.filter(r => 
        r.productId === product.id && r.type === 'out' && r.status === 'approved'
      );
      
      const inQuantity = inRecords.reduce((q, r) => q + r.quantity, 0);
      const outQuantity = outRecords.reduce((q, r) => q + r.quantity, 0);
      
      return sum + (inQuantity - outQuantity);
    }, 0);
    
    const pendingApprovals = mockInventoryRecords.filter(r => r.status === 'pending').length;
    const unreadNotifications = mockNotifications.filter(n => !n.read).length;
    
    setStats({
      totalProducts,
      totalInventory,
      pendingApprovals,
      unreadNotifications
    });
    
    // 准备图表数据
    // 按日期统计出入库数量
    const dateMap = new Map<string, { in: number, out: number }>();
    
    mockInventoryRecords.forEach(record => {
      const date = new Date(record.recordedAt).toLocaleDateString('zh-CN');
      if (!dateMap.has(date)) {
        dateMap.set(date, { in: 0, out: 0 });
      }
      
      const data = dateMap.get(date)!;
      if (record.type === 'in' && record.status === 'approved') {
        data.in += record.quantity;
      } else if (record.type === 'out' && record.status === 'approved') {
        data.out += record.quantity;
      }
    });
    
    const barChartData = Array.from(dateMap.entries()).map(([date, data]) => ({
      date,
      入库: data.in,
      出库: data.out
    }));
    
    setChartData(barChartData);
    
    // 按分类统计产品数量
    const categoryMap = new Map<string, number>();
    
    mockProducts.forEach(product => {
      const count = categoryMap.get(product.category) || 0;
      categoryMap.set(product.category, count + 1);
    });
    
    const pieChartData = Array.from(categoryMap.entries()).map(([name, value]) => ({
      name,
      value
    }));
    
    setCategoryData(pieChartData);
  }, []);

  if (!user) {
    return <div className="text-center text-gray-500 mt-10">请先登录</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* 顶部导航栏 */}
      <header className="bg-white dark:bg-gray-800 shadow-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-semibold text-gray-900 dark:text-white">
                文创产品出入库管理系统
              </h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600 dark:text-gray-300">
                欢迎，{user.name} ({user.role === 'admin' ? '管理员' : user.role === 'manager' ? '经理' : '员工'})
              </span>
              <button
                onClick={logout}
                className="flex items-center px-3 py-1 rounded-full bg-red-100 text-red-600 dark:bg-red-900 dark:text-red-200 hover:bg-red-200 dark:hover:bg-red-800 transition-colors text-sm"
              >
                <i className="fa fa-sign-out-alt mr-1"></i> 退出
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* 主要内容 */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 功能导航 */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <motion.div 
            whileHover={{ y: -5 }}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 border-l-4 border-blue-500"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">产品总数</p>
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{stats.totalProducts}</h3>
              </div>
              <div className="bg-blue-100 dark:bg-blue-900 p-3 rounded-lg">
                <i className="fa fa-box text-blue-600 dark:text-blue-300 text-xl"></i>
              </div>
            </div>
            <Link 
              to="/products" 
              className="mt-4 inline-flex items-center text-sm font-medium text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300"
            >
              查看详情 <i className="fa fa-chevron-right ml-1 text-xs"></i>
            </Link>
          </motion.div>
          
          <motion.div 
            whileHover={{ y: -5 }}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 border-l-4 border-green-500"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">库存总量</p>
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{stats.totalInventory}</h3>
              </div>
              <div className="bg-green-100 dark:bg-green-900 p-3 rounded-lg">
                <i className="fa fa-warehouse text-green-600 dark:text-green-300 text-xl"></i>
              </div>
            </div>
            <Link 
              to="/inventory-in" 
              className="mt-4 inline-flex items-center text-sm font-medium text-green-600 dark:text-green-400 hover:text-green-800 dark:hover:text-green-300"
            >
              查看详情 <i className="fa fa-chevron-right ml-1 text-xs"></i>
            </Link>
          </motion.div>
          
          <motion.div 
            whileHover={{ y: -5 }}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 border-l-4 border-yellow-500"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">待审批</p>
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{stats.pendingApprovals}</h3>
              </div>
              <div className="bg-yellow-100 dark:bg-yellow-900 p-3 rounded-lg">
                <i className="fa fa-clock text-yellow-600 dark:text-yellow-300 text-xl"></i>
              </div>
            </div>
            <Link 
              to="/inventory-out" 
              className="mt-4 inline-flex items-center text-sm font-medium text-yellow-600 dark:text-yellow-400 hover:text-yellow-800 dark:hover:text-yellow-300"
            >
              查看详情 <i className="fa fa-chevron-right ml-1 text-xs"></i>
            </Link>
          </motion.div>
          
          <motion.div 
            whileHover={{ y: -5 }}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 border-l-4 border-purple-500"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">未读通知</p>
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{stats.unreadNotifications}</h3>
              </div>
              <div className="bg-purple-100 dark:bg-purple-900 p-3 rounded-lg">
                <i className="fa fa-bell text-purple-600 dark:text-purple-300 text-xl"></i>
              </div>
            </div>
            <Link 
              to="/notifications" 
              className="mt-4 inline-flex items-center text-sm font-medium text-purple-600 dark:text-purple-400 hover:text-purple-800 dark:hover:text-purple-300"
            >
              查看详情 <i className="fa fa-chevron-right ml-1 text-xs"></i>
            </Link>
          </motion.div>
        </div>
        
        {/* 图表区域 */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 lg:col-span-2">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">出入库趋势</h2>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chartData}
                  margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="入库" fill="#0088FE" />
                  <Bar dataKey="出库" fill="#FF8042" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
          
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">产品分类统计</h2>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
        
        {/* 快速操作 */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 mb-8">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">快速操作</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="flex flex-col items-center justify-center p-4 rounded-xl bg-blue-50 dark:bg-blue-900/30 border border-blue-100 dark:border-blue-800 hover:bg-blue-100 dark:hover:bg-blue-900/50 transition-colors"
            >
              <i className="fa fa-plus-circle text-blue-600 dark:text-blue-400 text-2xl mb-2"></i>
              <span className="text-sm font-medium text-gray-900 dark:text-white">产品入库</span>
            </motion.button>
            
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="flex flex-col items-center justify-center p-4 rounded-xl bg-orange-50 dark:bg-orange-900/30 border border-orange-100 dark:border-orange-800 hover:bg-orange-100 dark:hover:bg-orange-900/50 transition-colors"
            >
              <i className="fa fa-minus-circle text-orange-600 dark:text-orange-400 text-2xl mb-2"></i>
              <span className="text-sm font-medium text-gray-900 dark:text-white">产品出库</span>
            </motion.button>
            
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="flex flex-col items-center justify-center p-4 rounded-xl bg-green-50 dark:bg-green-900/30 border border-green-100 dark:border-green-800 hover:bg-green-100 dark:hover:bg-green-900/50 transition-colors"
            >
              <i className="fa fa-check-circle text-green-600 dark:text-green-400 text-2xl mb-2"></i>
              <span className="text-sm font-medium text-gray-900 dark:text-white">审批记录</span>
            </motion.button>
            
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="flex flex-col items-center justify-center p-4 rounded-xl bg-purple-50 dark:bg-purple-900/30 border border-purple-100 dark:border-purple-800 hover:bg-purple-100 dark:hover:bg-purple-900/50 transition-colors"
            >
              <i className="fa fa-list-alt text-purple-600 dark:text-purple-400 text-2xl mb-2"></i>
              <span className="text-sm font-medium text-gray-900 dark:text-white">所有记录</span>
            </motion.button>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;