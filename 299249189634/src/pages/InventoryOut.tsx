import { useState, useContext, useEffect } from 'react';
import { AuthContext } from '../contexts/authContext';
import { mockProducts, mockInventoryRecords } from '../lib/mockData';
import { InventoryRecord, Product } from '../models/types';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

const InventoryOut = () => {
  const { user, isAuthorized } = useContext(AuthContext);
  const [products, setProducts] = useState<Product[]>([]);
  const [inventoryRecords, setInventoryRecords] = useState<InventoryRecord[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<string>('');
  const [quantity, setQuantity] = useState<string>('');
  const [unitPrice, setUnitPrice] = useState<string>('');
  const [remarks, setRemarks] = useState<string>('');
  const [uploadedImage, setUploadedImage] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingRecord, setEditingRecord] = useState<InventoryRecord | null>(null);
  const [viewMode, setViewMode] = useState<'all' | 'pending' | 'approved'>('all');
  
  const isManagerOrAdmin = isAuthorized(['manager', 'admin']);
  
  useEffect(() => {
    setProducts(mockProducts);setInventoryRecords(mockInventoryRecords.filter(r => r.type === 'out'));
  }, []);
  
  // 获取产品库存数量
  const getProductStock = (productId: string): number => {
    // 计算入库总量
    const inRecords = mockInventoryRecords.filter(r => 
      r.productId === productId && r.type === 'in' && r.status === 'approved'
    );
    const inTotal = inRecords.reduce((sum, r) => sum + r.quantity, 0);
    
    // 计算出库总量
    const outRecords = mockInventoryRecords.filter(r => 
      r.productId === productId && r.type === 'out' && r.status === 'approved'
    );
    const outTotal = outRecords.reduce((sum, r) => sum + r.quantity, 0);
    
    // 计算当前库存
    return inTotal - outTotal;
  };
  
  // 过滤记录
  const filteredRecords = inventoryRecords.filter(record => {
    if (viewMode === 'all') return true;
    return record.status === viewMode;
  });
  
  // 模拟图片上传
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
      const mockImageUrl = `https://space.coze.cn/api/coze_space/gen_image?image_size=landscape_4_3&prompt=Warehouse%20shipment%20document%2C%20inventory%20out%20receipt&sign=6ee514c804a8344eef76af80f069b60f`;
      
      setUploadedImage(mockImageUrl);
      toast.success('图片上传成功');
      setLoading(false);
    }, 1000);
  };
  
  // 提交出库记录
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedProduct || !quantity || !unitPrice) {
      toast.error('请填写完整的出库信息');
      return;
    }
    
    const numQuantity = parseInt(quantity);
    const numUnitPrice = parseFloat(unitPrice);
    
    if (isNaN(numQuantity) || numQuantity <= 0) {
      toast.error('请输入有效的数量');
      return;
    }
    
    if (isNaN(numUnitPrice) || numUnitPrice <= 0) {
      toast.error('请输入有效的单价');
      return;
    }
    
    if (!user) {
      toast.error('请先登录');
      return;
    }
    
    // 检查库存是否充足
    const currentStock = getProductStock(selectedProduct);
    if (numQuantity > currentStock) {
      toast.error(`库存不足，当前库存仅${currentStock}件`);
      return;
    }
    
    setLoading(true);
    
    // 模拟提交延迟
    setTimeout(() => {
      const product = products.find(p => p.id === selectedProduct);
      if (!product) {
        toast.error('找不到选中的产品');
        setLoading(false);
        return;
      }
      
      const newRecord: InventoryRecord = {
        id: Date.now().toString(),
        productId: selectedProduct,
        type: 'out',
        quantity: numQuantity,
        unitPrice: numUnitPrice,
        totalAmount: numQuantity * numUnitPrice,
        remarks: remarks,
        recordedBy: user.id,
        recordedByName: user.name,
        recordedAt: new Date().toISOString(),
        status: isManagerOrAdmin ? 'approved' : 'pending',
        imageUrl: uploadedImage
      };
      
      // 添加到记录列表
      setInventoryRecords(prev => [newRecord, ...prev]);
      
      // 显示成功提示
      if (isManagerOrAdmin) {
        toast.success(`成功出库 ${product.name} ${numQuantity} 件，已自动批准`);
      } else {
        toast.success(`成功提交 ${product.name} ${numQuantity} 件的出库申请，等待审批`);
      }
      
      // 重置表单
      resetForm();
      
      setLoading(false);
    }, 800);
  };
  
  // 重置表单
  const resetForm = () => {
    setSelectedProduct('');
    setQuantity('');
    setUnitPrice('');
    setRemarks('');
    setUploadedImage('');
    setEditingRecord(null);
    setShowModal(false);
  };
  
  // 审批出库记录
  const handleApprove = (recordId: string, approve: boolean) => {
    if (!user) return;
    
    setLoading(true);
    
    // 模拟审批延迟
    setTimeout(() => {
      // 如果是批准，需要再次检查库存
      if (approve) {
        const record = inventoryRecords.find(r => r.id === recordId);
        if (record) {
          const currentStock = getProductStock(record.productId);
          if (record.quantity > currentStock) {
            toast.error(`库存不足，当前库存仅${currentStock}件，无法批准出库`);
            setLoading(false);
            return;
          }
        }
      }
      
      setInventoryRecords(prev => 
        prev.map(record => {
          if (record.id === recordId) {
            return {
              ...record,
              status: approve ? 'approved' : 'rejected',
              approvedBy: user.id,
              approvedByName: user.name,
              approvedAt: new Date().toISOString()
            };
          }
          return record;
        })
      );
      
      toast.success(approve ? '出库记录已批准' : '出库记录已拒绝');
      setLoading(false);
    }, 500);
  };
  
  // 获取产品名称
  const getProductName = (productId: string) => {
    const product = products.find(p => p.id === productId);
    return product ? product.name : '未知产品';
  };
  
  // 查看记录详情
  const viewRecordDetail = (record: InventoryRecord) => {
    setEditingRecord(record);
    setShowModal(true);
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
                产品出库管理
              </h1>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 出库表单 */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 mb-8">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">新增出库记录</h2>
          
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label 
                  htmlFor="product" 
                  className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1"
                >
                  选择产品
                </label>
                <select
                  id="product"
                  value={selectedProduct}
                  onChange={(e) => setSelectedProduct(e.target.value)}
                  className="w-full px-4 py-2 rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                  required
                >
                  <option value="">请选择产品</option>
                  {products.map(product => {
                    const stock = getProductStock(product.id);
                    return (
                      <option key={product.id} value={product.id}>
                        {product.name} - ¥{product.price.toFixed(2)} (库存: {stock}件)
                      </option>
                    );
                  })}
                </select>
                {selectedProduct && (
                  <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                    当前库存: {getProductStock(selectedProduct)} 件
                  </p>
                )}
              </div>
              
              <div>
                <label 
                  htmlFor="quantity" 
                  className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1"
                >
                  出库数量
                </label>
                <input
                  type="number"
                  id="quantity"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className="w-full px-4 py-2 rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                  placeholder="请输入出库数量"
                  required
                  min="1"
                  max={selectedProduct ? getProductStock(selectedProduct) : undefined}
                />
              </div>
              
              <div>
                <label 
                  htmlFor="unitPrice" 
                  className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1"
                >
                  单价 (元)
                </label>
                <input
                  type="number"
                  id="unitPrice"
                  value={unitPrice}
                  onChange={(e) => setUnitPrice(e.target.value)}
                  className="w-full px-4 py-2 rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                  placeholder="请输入出库单价"
                  required
                  min="0.01"
                  step="0.01"
                />
              </div>
              
              <div className="md:col-span-2">
                <label 
                  htmlFor="remarks" 
                  className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1"
                >
                  备注信息
                </label>
                <textarea
                  id="remarks"
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  className="w-full px-4 py-2 rounded-xl border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                  placeholder="请输入备注信息（可选）"
                  rows={3}
                ></textarea>
              </div>
              
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">
                  上传出库凭证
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
                  {uploadedImage && (
                    <div className="flex items-center">
                      <div className="h-12 w-12 bg-gray-200 dark:bg-gray-700 rounded-lg overflow-hidden mr-2">
                        <img 
                          src={uploadedImage} 
                          alt="上传预览" 
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => setUploadedImage('')}
                        className="text-red-500 hover:text-red-700"
                      >
                        <i className="fa fa-times"></i>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
            
            <div className="mt-6 flex justify-end">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                disabled={loading}
                className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-xl shadow-sm text-white bg-orange-600 hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 transition-all"
              >
                {loading ? (
                  <>
                    <i className="fa fa-spinner fa-spin mr-2"></i>
                    提交中...
                  </>
                ) : (
                  '提交出库记录'
                )}
              </motion.button>
            </div>
          </form>
        </div>
        
        {/* 出库记录列表 */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 md:mb-0">
              出库记录列表
            </h2>
            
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
                onClick={() => setViewMode('pending')}
                className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                  viewMode === 'pending'
                    ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                    : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}
              >
                待审批
              </button>
              <button
                onClick={() => setViewMode('approved')}
                className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                  viewMode === 'approved'
                    ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                    : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}
              >
                已批准
              </button>
            </div>
          </div>
          
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead className="bg-gray-50 dark:bg-gray-700">
                <tr>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider"
                  >
                    产品名称
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider"
                  >
                    出库数量
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider"
                  >
                    单价/总额
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider"
                  >
                    状态
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider"
                  >
                    操作人
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider"
                  >
                    操作时间
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider"
                  >
                    操作
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                {filteredRecords.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-10 text-center text-gray-500 dark:text-gray-400">
                      暂无出库记录
                    </td>
                  </tr>
                ) : (
                  filteredRecords.map((record) => (
                    <tr key={record.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900 dark:text-white">
                          {getProductName(record.productId)}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900 dark:text-white">{record.quantity}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900 dark:text-white">
                          ¥{record.unitPrice?.toFixed(2)} / ¥{record.totalAmount?.toFixed(2)}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                            record.status === 'approved'
                              ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                              : record.status === 'pending'
                              ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                              : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                          }`}
                        >
                          {record.status === 'approved'
                            ? '已批准'
                            : record.status === 'pending'
                            ? '待审批'
                            : '已拒绝'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900 dark:text-white">{record.recordedByName}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                        {new Date(record.recordedAt).toLocaleString('zh-CN', {
                          year: 'numeric',
                          month: '2-digit',
                          day: '2-digit',
                          hour: '2-digit',
                          minute: '2-digit',
                          second: '2-digit'
                        })}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex space-x-2">
                          <button
                            onClick={() => viewRecordDetail(record)}
                            className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300"
                          >
                            <i className="fa fa-eye mr-1"></i> 查看
                          </button>
                          {isManagerOrAdmin && record.status === 'pending' && (
                            <>
                              <button
                                onClick={() => handleApprove(record.id, true)}
                                className="text-green-600 hover:text-green-900 dark:text-green-400 dark:hover:text-green-300"
                              >
                                <i className="fa fa-check mr-1"></i> 批准
                              </button>
                              <button
                                onClick={() => handleApprove(record.id, false)}
                                className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300"
                              >
                                <i className="fa fa-times mr-1"></i> 拒绝
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
      
      {/* 详情弹窗 */}
      {showModal && editingRecord && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="bg-white dark:bg-gray-800 rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
          >
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">出库记录详情</h3>
                <button
                  onClick={() => setShowModal(false)}
                  className="text-gray-400 hover:text-gray-500 dark:text-gray-500 dark:hover:text-gray-400"
                >
                  <i className="fa fa-times"></i>
                </button>
              </div>
              
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">产品名称</p>
                    <p className="text-base font-medium text-gray-900 dark:text-white">{getProductName(editingRecord.productId)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">出库数量</p>
                    <p className="text-base font-medium text-gray-900 dark:text-white">{editingRecord.quantity}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">单价</p>
                    <p className="text-base font-medium text-gray-900 dark:text-white">¥{editingRecord.unitPrice?.toFixed(2)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">总额</p>
                    <p className="text-base font-medium text-gray-900 dark:text-white">¥{editingRecord.totalAmount?.toFixed(2)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">状态</p>
                    <span
                      className={`inline-flex px-2 py-1 text-xs leading-5 font-semibold rounded-full ${
                        editingRecord.status === 'approved'
                          ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                          : editingRecord.status === 'pending'
                          ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                          : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                      }`}
                    >
                      {editingRecord.status === 'approved'
                        ? '已批准'
                        : editingRecord.status === 'pending'
                        ? '待审批'
                        : '已拒绝'}
                    </span>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">操作人</p>
                    <p className="text-base font-medium text-gray-900 dark:text-white">{editingRecord.recordedByName}</p>
                  </div>
                </div>
                
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">操作时间</p>
                  <p className="text-base font-medium text-gray-900 dark:text-white">
                    {new Date(editingRecord.recordedAt).toLocaleString('zh-CN', {
                      year: 'numeric',
                      month: '2-digit',
                      day: '2-digit',
                      hour: '2-digit',
                      minute: '2-digit',
                      second: '2-digit'
                    })}
                  </p>
                </div>
                
                {editingRecord.approvedBy && (
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">审批信息</p>
                    <p className="text-base font-medium text-gray-900 dark:text-white">
                      审批人：{editingRecord.approvedByName}，审批时间：
                      {new Date(editingRecord.approvedAt!).toLocaleString('zh-CN', {
                        year: 'numeric',
                        month: '2-digit',
                        day: '2-digit',
                        hour: '2-digit',
                        minute: '2-digit',
                        second: '2-digit'
                      })}
                    </p>
                  </div>
                )}
                
                {editingRecord.remarks && (
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">备注信息</p>
                    <p className="text-base font-medium text-gray-900 dark:text-white">{editingRecord.remarks}</p>
                  </div>
                )}
                
                {editingRecord.imageUrl && (
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">凭证图片</p>
                    <div className="mt-2 rounded-lg overflow-hidden bg-gray-100 dark:bg-gray-700 p-2">
                      <img 
                        src={editingRecord.imageUrl} 
                        alt="出库凭证" 
                        className="w-full max-h-64 object-contain"
                      />
                    </div>
                  </div>
                )}
              </div>
              
              <div className="mt-6 flex justify-end">
                <button
                  onClick={() => setShowModal(false)}
                  className="inline-flex items-center px-4 py-2 border border-gray-300 dark:border-gray-600 shadow-sm text-sm font-medium rounded-xl text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
                >
                  关闭
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default InventoryOut;