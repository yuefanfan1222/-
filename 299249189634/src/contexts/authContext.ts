import { createContext, ReactNode, useState, useEffect } from "react";

// 定义用户类型
interface User {
  id: string;
  name: string;
  username: string;
  role: 'admin' | 'manager' | 'staff';
}

// 定义认证上下文类型
interface AuthContextType {
  isAuthenticated: boolean;
  user: User | null;
  setIsAuthenticated: (value: boolean) => void;
  login: (username: string, password: string) => boolean;
  logout: () => void;
  isAuthorized: (roles: string[]) => boolean;
}

// 创建认证上下文
export const AuthContext = createContext<AuthContextType>({
  isAuthenticated: false,
  user: null,
  setIsAuthenticated: () => {},
  login: () => false,
  logout: () => {},
  isAuthorized: () => false,
});

// 模拟用户数据
const mockUsers: User[] = [
  {
    id: '1',
    name: '管理员',
    username: 'admin',
    role: 'admin',
  },
  {
    id: '2',
    name: '仓库经理',
    username: 'manager',
    role: 'manager',
  },
  {
    id: '3',
    name: '仓库员工',
    username: 'staff1',
    role: 'staff',
  },
];

// 认证提供者组件
export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<User | null>(null);

  // 从本地存储加载认证状态
  useEffect(() => {
    const savedAuth = localStorage.getItem('auth');
    if (savedAuth) {
      try {
        const parsedAuth = JSON.parse(savedAuth);
        if (parsedAuth.isAuthenticated && parsedAuth.user) {
          setIsAuthenticated(true);
          setUser(parsedAuth.user);
        }
      } catch (error) {
        console.error('Failed to parse auth data:', error);
      }
    }
  }, []);

  // 保存认证状态到本地存储
  useEffect(() => {
    if (isAuthenticated && user) {
      localStorage.setItem('auth', JSON.stringify({ isAuthenticated, user }));
    } else {
      localStorage.removeItem('auth');
    }
  }, [isAuthenticated, user]);

  // 登录方法
  const login = (username: string, password: string): boolean => {
    // 模拟验证逻辑（实际项目中应该调用API）
    const foundUser = mockUsers.find(u => u.username === username && password === '123456');
    
    if (foundUser) {
      setIsAuthenticated(true);
      setUser(foundUser);
      return true;
    }
    
    return false;
  };

  // 登出方法
  const logout = () => {
    setIsAuthenticated(false);
    setUser(null);
    localStorage.removeItem('auth');
  };

  // 权限检查方法
  const isAuthorized = (roles: string[]): boolean => {
    if (!user) return false;
    return roles.includes(user.role);
  };

  // 提供认证上下文值
  const contextValue: AuthContextType = {
    isAuthenticated,
    user,
    setIsAuthenticated,
    login,
    logout,
    isAuthorized,
  };

  // 使用React.createElement替代JSX语法
  return React.createElement(
    AuthContext.Provider,
    { value: contextValue },
    children
  );
};