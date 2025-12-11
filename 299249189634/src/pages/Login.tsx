import { useState, useContext } from 'react';
import { AuthContext } from '../contexts/authContext';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!username || !password) {
      toast.error('请输入用户名和密码');
      return;
    }

    setLoading(true);
    
    // 模拟登录延迟
    setTimeout(() => {
      const success = login(username, password);
      
      if (success) {
        toast.success('登录成功');
        navigate('/dashboard');
      } else {
        toast.error('用户名或密码错误');
      }
      
      setLoading(false);
    }, 800);
  };

  // 模拟用户快速登录
  const quickLogin = (userType: string) => {
    const usernameMap: Record<string, string> = {
      admin: 'admin',
      manager: 'manager',
      staff: 'staff1'
    };
    
    if (usernameMap[userType]) {
      setUsername(usernameMap[userType]);
      setPassword('123456');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-gray-900 dark:to-blue-900 flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md bg-white dark:bg-gray-800 rounded-2xl shadow-xl overflow-hidden"
      >
        <div className="p-8">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white">
              文创产品出入库管理系统
            </h2>
            <p className="mt-2 text-gray-600 dark:text-gray-300">请登录您的账户</p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="mb-4">
              <label 
                htmlFor="username" 
                className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1"
              >
                用户名
              </label>
              <input
                type="text"
                id="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                placeholder="请输入用户名"
                autoFocus
              />
            </div>

            <div className="mb-6">
              <label 
                htmlFor="password" 
                className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1"
              >
                密码
              </label>
              <input
                type="password"
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                placeholder="请输入密码"
              />
            </div>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded-xl shadow-lg hover:shadow-xl transition-all flex items-center justify-center"
            >
              {loading ? (
                <>
                  <i className="fa fa-spinner fa-spin mr-2"></i>
                  登录中...
                </>
              ) : (
                '登录'
              )}
            </motion.button>
          </form>

          <div className="mt-6 space-y-2">
            <p className="text-sm text-gray-500 dark:text-gray-400 text-center">
              或使用以下角色快速登录（密码默认：123456）
            </p>
            <div className="flex space-x-2 justify-center">
              <button
                onClick={() => quickLogin('admin')}
                className="px-3 py-1 text-xs font-medium rounded-full bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200 hover:bg-indigo-200 dark:hover:bg-indigo-800 transition-colors"
              >
                管理员
              </button>
              <button
                onClick={() => quickLogin('manager')}
                className="px-3 py-1 text-xs font-medium rounded-full bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 hover:bg-green-200 dark:hover:bg-green-800 transition-colors"
              >
                经理
              </button>
              <button
                onClick={() => quickLogin('staff')}
                className="px-3 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 hover:bg-blue-200 dark:hover:bg-blue-800 transition-colors"
              >
                员工
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Login;