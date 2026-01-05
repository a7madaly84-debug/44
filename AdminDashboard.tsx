
import React from 'react';
import { User, UserStatus, Order, MarketplaceItem, UserRole } from '../types';

interface AdminDashboardProps {
  users: User[];
  setUsers: (users: User[]) => void;
  orders: Order[];
  marketplaceItems: MarketplaceItem[];
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ users, setUsers, orders, marketplaceItems }) => {
  
  const toggleUserStatus = (userId: string, status: UserStatus) => {
    const updated = users.map(u => u.id === userId ? { ...u, status } : u);
    setUsers(updated);
  };

  const pendingUsers = users.filter(u => u.status === UserStatus.PENDING);

  return (
    <div className="space-y-8">
      <section>
        <h2 className="text-2xl font-black mb-6 flex items-center gap-2">
          <span className="w-2 h-8 bg-emerald-600 rounded-full"></span>
          طلبات التسجيل الجديدة ({pendingUsers.length})
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {pendingUsers.map(user => (
            <div key={user.id} className="bg-white p-6 rounded-[2rem] shadow-sm border border-emerald-50">
              <div className="flex justify-between items-start mb-4">
                <span className={`text-[10px] px-3 py-1 rounded-full font-black ${user.role === UserRole.WAREHOUSE ? 'bg-emerald-100 text-emerald-700' : 'bg-green-100 text-green-700'}`}>
                  {user.role === UserRole.WAREHOUSE ? 'مخزن' : 'صيدلية'}
                </span>
              </div>
              <h3 className="font-black text-lg text-emerald-900">{user.entityName}</h3>
              <p className="text-sm text-gray-400 mb-6 font-bold">{user.phone}</p>
              
              <div className="flex gap-2">
                <button 
                  onClick={() => toggleUserStatus(user.id, UserStatus.APPROVED)}
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white py-3 rounded-xl text-xs font-black transition shadow-md shadow-emerald-50"
                >موافقة</button>
                <button 
                  onClick={() => toggleUserStatus(user.id, UserStatus.REJECTED)}
                  className="flex-1 bg-red-50 hover:bg-red-100 text-red-600 py-3 rounded-xl text-xs font-black transition"
                >رفض</button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'إجمالي المستخدمين', val: users.length, color: 'emerald' },
          { label: 'الطلبيات المنفذة', val: orders.length, color: 'green' },
          { label: 'عروض السوق', val: marketplaceItems.length, color: 'emerald' },
          { label: 'إجمالي التداولات', val: `${orders.reduce((sum, o) => sum + o.totalPrice, 0).toLocaleString()} ج.م`, color: 'emerald' }
        ].map((stat, i) => (
          <div key={i} className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-emerald-50 flex flex-col items-center text-center">
            <p className="text-gray-400 text-xs font-black uppercase tracking-widest mb-2">{stat.label}</p>
            <p className={`text-3xl font-black text-emerald-600`}>{stat.val}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminDashboard;
