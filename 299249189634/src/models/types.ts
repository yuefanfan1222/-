// 产品信息接口
export interface Product {
  id: string;
  name: string;
  description: string;
  category: string;
  price: number;
  imageUrl: string;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
}

// 库存记录接口
export interface InventoryRecord {
  id: string;
  productId: string;
  type: 'in' | 'out';
  quantity: number;
  unitPrice?: number;
  totalAmount?: number;
  remarks?: string;
  recordedBy: string;
  recordedByName: string;
  recordedAt: string;
  approvedBy?: string;
  approvedByName?: string;
  approvedAt?: string;
  status: 'pending' | 'approved' | 'rejected';
  imageUrl?: string;
}

// 通知接口
export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'success' | 'warning' | 'error' | 'info';
  relatedId?: string;
  createdAt: string;
  read: boolean;
  createdBy: string;
  createdByName: string;
}

// 图片上传响应接口
export interface UploadResponse {
  success: boolean;
  imageUrl?: string;
  error?: string;
}