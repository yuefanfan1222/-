import { useState, useContext, useEffect } from 'react';
import { AuthContext } from '../contexts/authContext';
import { mockProducts } from '../lib/mockData';
import { Product } from '../models/types';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

const Products = () => {
  const { user, isAuthorized } = useContext(AuthContext);
  const [products, setProducts] = useState<Product[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: '',
    price: '',
    imageUrl: ''
  });
  const [loading, setLoading] = useState(false);
  
  const isAdminOrManager = isAuthorized(['admin', 'manager']);
  
  useEffect(() => {
    setProducts(mockProducts);
  }, []);
  
  // 获取所有分类
  const categories = ['all', ...Array.from(new Set(products.map(p => p.category)))];
  
  // 过滤产品
  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         product.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || product.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });
  
  // 打开新增/编辑模态框
  const openModal = (product?: Product) => {
    if (product) {
      setEditingProduct(product);
      setFormData({
        name: product.name,
        description: product.description,
        category: product.category,
        price: product.price.toString(),
        imageUrl: product.imageUrl
      });
    } else {
      setEditingProduct(null);
      setFormData({
        name: '',
        description: '',
        category: '',
        price: '',
        imageUrl: ''
      });
    }
    setShowModal(true);
  };
  
  // 处理表单输入变化
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };
  
  // 处理图片上传
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    // 检查文件类型
    if (!file.type.startsWith('image/')) {
      toast.error('请上传图片文件');
      return;
    }
    
    // 检查文件大小 (限制5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('文件大小不能超过5MB');
      return;
    }
    
    setLoading(true);
    
    // 模拟上传延迟
    setTimeout(() => {
      // 生成模拟的图片URL
      const mockImageUrl = `https://space.coze.cn/api/coze_space/gen_image?image_size=landscape_4_3&prompt=Creative%20cultural%20product%2C%20design%20item&sign=b80ecf81054f2406ac56f34dd9d977c4`;
      
      setFormData(prev => ({ ...prev, imageUrl: mockImageUrl }));
      toast.success('图片上传成功');
      setLoading(false);
    }, 1000);
  };
  
  // 保存产品
  const handleSave = () => {
    const { name, description, category, price, imageUrl } = formData;
    
    if (!name || !description || !category || !price || !imageUrl) {
      toast.error('请填写完整的产品信息');
      return;
    }
    
    const numPrice = parseFloat(price);
    if (isNaN(numPrice) || numPrice <= 0) {
      toast.error('请输入有效的价格');
      return;
    }
    
    if (!user) {
      toast.error('请先登录');
      return;
    }
    
    setLoading(true);
    
    // 模拟保存延迟
    setTimeout(() => {
      if (editingProduct) {
        // 编辑现有产品
        setProducts(prev => 
          prev.map(product => 
            product.id === editingProduct.id
              ? {
                  ...product,
                  name,
                  description,
                  category,
                  price: numPrice,
                  imageUrl,
                  updatedAt: new Date().toISOString()
                }
              : product
          )
        );
        toast.success('产品信息已更新');
      } else {
        // 新增产品
        const newProduct: Product = {
          id: Date.now().toString(),
          name,
          description,
          category,
          price: numPrice,
          imageUrl,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          createdBy: user.id
        };
        
        setProducts(prev => [newProduct, ...prev]);
        toast.success('新产品已添加');
      }
      
      // 关闭模态框
      setShowModal(false);
      setLoading(false);
    }, 800);
  };
  
  // 删除产品
  const handleDelete = (productId: string) => {
    if (window.confirm('确定要删除这个产品吗？此操作不可撤销。')) {
      setLoading(true);
      
      // 模拟删除延迟
      setTimeout(() => {
        setProducts(prev => prev.filter(product => product.id !== productId));
        toast.success('产品已删除');
        setLoading(false);
      }, 500);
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
                产品管理
              </h1>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 搜索和筛选 */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2">
              <label 
                htmlFor="search" 
                className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1"
              >
                搜索产品
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <i className="fa fa-search text-gray-400"></i>
                </div>
                <input
                  type="text"
                  id="search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                  placeholder="输入产品名称或描述进行搜索"
                />
              </div>
            </div>
            
            <div>
              <label 
                htmlFor="category" 
                className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1"
              >
                分类筛选
              </label>
              <select
                id="category"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="w-full px-4 py-2 rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
              >
                {categories.map(category => (
                  <option key={category} value={category}>
                    {category === 'all' ? '全部分类' : category}
                  </option>
                ))}
              </select>
            </div>
          </div>
          
          {isAdminOrManager && (
            <div className="mt-6 flex justify-end">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => openModal()}
                className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-xl shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-all"
              >
                <i className="fa fa-plus mr-2"></i> 新增产品
              </motion.button>
            </div>
          )}
        </div>
        
        {/* 产品列表 */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.length === 0 ? (
            <div className="col-span-full bg-white dark:bg-gray-800 rounded-xl shadow-md p-10 flex flex-col items-center justify-center">
              <i className="fa fa-box-open text-4xl text-gray-300 dark:text-gray-600 mb-4"></i>
              <p className="text-gray-500 dark:text-gray-400 text-center">没有找到匹配的产品</p>
            </div>
          ) : (
            filteredProducts.map(product => (
              <motion.div
                key={product.id}
                whileHover={{ y: -5 }}
                className="bg-white dark:bg-gray-800 rounded-xl shadow-md overflow-hidden flex flex-col h-full"
              >
                <div className="relative h-48 bg-gray-100 dark:bg-gray-700">
                  <img 
                    src={product.imageUrl} 
                    alt={product.name} 
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-6 flex flex-col flex-grow">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white line-clamp-1">
                      {product.name}
                    </h3>
                    <span className="text-lg font-bold text-blue-600 dark:text-blue-400">
                      ¥{product.price.toFixed(2)}
                    </span>
                  </div>
                  
                  <p className="text-gray-600 dark:text-gray-300 text-sm mb-4 line-clamp-2 flex-grow">
                    {product.description}
                  </p>
                  
                  <div className="flex justify-between items-center">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                      {product.category}
                    </span>
                    
                    <div className="flex space-x-2">
                      <button
                        onClick={() => openModal(product)}
                        className="text-blue-500 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                        disabled={!isAdminOrManager}
                      >
                        <i className="fa fa-edit"></i>
                      </button>
                      <button
                        onClick={() => handleDelete(product.id)}
                        className="text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                        disabled={!isAdminOrManager}
                      >
                        <i className="fa fa-trash"></i>
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </div>
      </main>
      
      {/* 产品编辑/新增弹窗 */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
          >
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  {editingProduct ? '编辑产品' : '新增产品'}
                </h3>
                <button
                  onClick={() => setShowModal(false)}
                  className="text-gray-400 hover:text-gray-500 dark:text-gray-500 dark:hover:text-gray-400"
                >
                  <i className="fa fa-times"></i>
                </button>
              </div>
              
              <form onSubmit={(e) => { e.preventDefault(); handleSave(); }}>
                <div className="space-y-4">
                  <div>
                    <label 
                      htmlFor="name" 
                      className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1"
                    >
                      产品名称
                    </label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                      placeholder="请输入产品名称"
                      required
                    />
                  </div>
                  
                  <div>
                    <label 
                      htmlFor="description" 
                      className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1"
                    >
                      产品描述
                    </label>
                    <textarea
                      id="description"
                      name="description"
                      value={formData.description}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                      placeholder="请输入产品描述"
                      rows={3}
                      required
                    ></textarea>
                  </div>
                  
                  <div>
                    <label 
                      htmlFor="category" 
                      className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1"
                    >
                      产品分类
                    </label>
                    <input
                      type="text"
                      id="category"
                      name="category"
                      value={formData.category}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                      placeholder="请输入产品分类"
                      required
                    />
                  </div>
                  
                  <div>
                    <label 
                      htmlFor="price" 
                      className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1"
                    >
                      产品价格
                    </label>
                    <input
                      type="number"
                      id="price"
                      name="price"
                      value={formData.price}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                      placeholder="请输入产品价格"
                      required
                      min="0.01"
                      step="0.01"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">
                      产品图片
                    </label>
                    <div className="flex items-center space-x-4">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="hidden"
                        id="imageUpload"
                      />
                      <label
                        htmlFor="imageUpload"
                        className="inline-flex items-center justify-center px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-xl shadow-sm text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors cursor-pointer"
                      >
                        {loading ? (
                          <><i className="fa fa-spinner fa-spin mr-2"></i> 上传中...</>
                        ) : (
                          <><i className="fa fa-upload mr-2"></i> 选择图片</>
                        )}
                      </label>
                      {formData.imageUrl && (
                        <div className="flex items-center">
                          <div className="h-12 w-12 bg-gray-200 dark:bg-gray-700 rounded-lg overflow-hidden mr-2">
                            <img 
                              src={formData.imageUrl} 
                              alt="产品图片" 
                              className="h-full w-full object-cover"
                            />
                          </div>
                          <button
                            type="button"
                            onClick={() => setFormData(prev => ({ ...prev, imageUrl: '' }))}
                            className="text-red-500 hover:text-red-700"
                          >
                            <i className="fa fa-times"></i>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                
                <div className="mt-6 flex justify-end space-x-4">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="inline-flex items-center px-4 py-2 border border-gray-300 dark:border-gray-600 shadow-sm text-sm font-medium rounded-xl text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
                  >
                    取消
                  </button>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    type="submit"
                    disabled={loading}
                    className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-xl text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all"
                  >
                    {loading ? (
                      <>
                        <i className="fa fa-spinner fa-spin mr-2"></i>
                        保存中...
                      </>
                    ) : (
                      '保存'
                    )}
                  </motion.button>
                </div>
              </form>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default Products;