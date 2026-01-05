
export enum UserRole {
  PHARMACIST = 'PHARMACIST',
  WAREHOUSE = 'WAREHOUSE',
  ADMIN = 'ADMIN'
}

export enum UserStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED'
}

export interface User {
  id: string;
  code: string;
  name: string;
  phone: string; // تم التغيير من email إلى phone
  role: UserRole;
  status: UserStatus;
  entityName: string;
}

export interface Medicine {
  id: string;
  name: string;
  officialPrice: number;
  discount: number;
  warehouseId: string;
  warehouseName: string;
}

export interface FlashSale extends Medicine {
  endTime: string; // توقيت نهاية العرض
  originalDiscount: number;
}

export enum OrderType {
  DIRECT = 'DIRECT',
  MARKETPLACE = 'MARKETPLACE'
}

export interface Order {
  id: string;
  type: OrderType;
  pharmacistId: string;
  pharmacistName: string;
  warehouseId?: string;
  sellerName?: string;
  items: {
    medicineId: string;
    name: string;
    quantity: number;
    price: number;
    discount: number;
  }[];
  totalPrice: number;
  createdAt: string;
}

export interface MarketplaceItem {
  id: string;
  sellerId: string;
  sellerRole: UserRole;
  itemName: string;
  price: number;
  discount: number;
  quantity: number;
  description: string;
  createdAt: string;
}
