
import React, { useState } from 'react';
import { MarketplaceItem, User, UserRole } from '../types';

interface MarketplaceProps {
  currentUser: User;
  items: MarketplaceItem[];
  onAddItem: (item: MarketplaceItem) => void;
  onAddToCart: (item: MarketplaceItem) => void;
  users: User[];
}

const Marketplace: React.FC<MarketplaceProps> = ({ currentUser, items, onAddItem, onAddToCart, users }) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [newItem, setNewItem] = useState({ itemName: '', price: 0, discount: 0, quantity: 0, description: '' });

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const item: MarketplaceItem = {
      id: Math.random().toString(36).substr(2, 9),
      sellerId: currentUser.id,
      sellerRole: currentUser.role,
      itemName: newItem.itemName,
      price: newItem.price,
      discount: newItem.discount,
      quantity: newItem.quantity,
      description: newItem.description,
      createdAt: new Date().toISOString()
    };
    onAddItem(item);
    setShowAddModal(false);
    setNewItem({ itemName: '', price: 0, discount: 0, quantity: 0, description: '' });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap justify-between items-center bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100 gap-4">
        <div className="flex items-center gap-4 text-right">
          <div className="w-16 h-16 bg-emerald-700 rounded-[1.5rem] flex items-center justify-center text-white shadow-lg shadow-emerald-50">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
          </div>
          <div>
            <h2 className="text-2xl font-black text-gray-900">سوق المشتريات المجهول</h2>
            <p className="text-gray-400 text-sm font-bold">بيع وشراء الأصناف الراكدة والمخزون الزائد بأمان تواصل</p>
          </div>
        </div>
        <button 
          onClick={() => setShowAddModal(true)} 
          className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-4 rounded-2xl font-black shadow-xl shadow-emerald-50 transition active:scale-95"
        >
          + عرض صنف للبيع
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {items.map(item => (
          <div key={item.id} className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden flex flex-col group hover:border-emerald-300 transition-all duration-300">
            <div className="bg-emerald-50/20 p-5 border-b border-gray-50 flex justify-between items-center">
              <span className="text-[10px] font-black text-gray-300 uppercase tracking-widest">بائع: {item.sellerRole === UserRole.WAREHOUSE ? 'مخزن' : 'صيدلية'}</span>
              <span className="bg-emerald-600 text-white text-[10px] font-black px-3 py-1 rounded-full shadow-sm">خصم %{item.discount}</span>
            </div>
            <div className="p-8 flex-1">
              <h3 className="text-xl font-black text-gray-900 mb-2 group-hover:text-emerald-600 transition-colors">{item.itemName}</h3>
              <p className="text-gray-400 text-xs mb-6 line-clamp-3 leading-relaxed font-bold italic">{item.description}</p>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-emerald-50/50 p-4 rounded-2xl border border-emerald-100/50">
                  <p className="text-[10px] text-emerald-600 font-black mb-1 uppercase">السعر</p>
                  <p className="font-black text-emerald-900 text-lg">{item.price} <span className="text-[10px]">ج.م</span></p>
                </div>
                <div className="bg-emerald-50/50 p-4 rounded-2xl border border-emerald-100/50">
                  <p className="text-[10px] text-emerald-600 font-black mb-1 uppercase">الكمية</p>
                  <p className="font-black text-emerald-900 text-lg">{item.quantity}</p>
                </div>
              </div>
            </div>
            <div className="p-6 bg-emerald-50/10 flex justify-between items-center border-t border-gray-50">
              <span className="text-[10px] text-gray-300 font-black">{new Date(item.createdAt).toLocaleDateString('ar-EG')}</span>
              <button 
                onClick={() => onAddToCart(item)}
                className="bg-white text-emerald-700 border-2 border-emerald-100 hover:border-emerald-600 hover:bg-emerald-600 hover:text-white px-6 py-2.5 rounded-xl text-xs font-black shadow-sm transition-all active:scale-95"
              >
                أضف للعربة
              </button>
            </div>
          </div>
        ))}
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-emerald-900/40 backdrop-blur-md z-[150] flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-[3rem] shadow-2xl p-10 animate-in zoom-in duration-200">
            <div className="flex justify-between items-center mb-8">
              <h3 className="text-2xl font-black text-emerald-700">عرض صنف للبيع</h3>
              <button onClick={() => setShowAddModal(false)} className="text-gray-300 hover:text-gray-900 font-black text-2xl transition-colors">&times;</button>
            </div>
            <form onSubmit={handleAddSubmit} className="space-y-6">
              <div>
                <label className="block text-xs font-black text-gray-400 mb-2 uppercase tracking-widest">اسم الصنف</label>
                <input required className="w-full px-6 py-4 border border-gray-100 bg-gray-50 rounded-2xl outline-none focus:ring-2 focus:ring-emerald-500 font-black transition-all" value={newItem.itemName} onChange={e => setNewItem({...newItem, itemName: e.target.value})} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-black text-gray-400 mb-2 uppercase tracking-widest">السعر</label>
                  <input type="number" required className="w-full px-6 py-4 border border-gray-100 bg-gray-50 rounded-2xl outline-none focus:ring-2 focus:ring-emerald-500 font-black" onChange={e => setNewItem({...newItem, price: parseFloat(e.target.value)})} />
                </div>
                <div>
                  <label className="block text-xs font-black text-gray-400 mb-2 uppercase tracking-widest">الخصم %</label>
                  <input type="number" className="w-full px-6 py-4 border border-gray-100 bg-gray-50 rounded-2xl outline-none focus:ring-2 focus:ring-emerald-500 font-black" onChange={e => setNewItem({...newItem, discount: parseFloat(e.target.value)})} />
                </div>
              </div>
              <div>
                <label className="block text-xs font-black text-gray-400 mb-2 uppercase tracking-widest">الكمية</label>
                <input type="number" required className="w-full px-6 py-4 border border-gray-100 bg-gray-50 rounded-2xl outline-none focus:ring-2 focus:ring-emerald-500 font-black" onChange={e => setNewItem({...newItem, quantity: parseInt(e.target.value)})} />
              </div>
              <div className="flex gap-4 pt-6">
                <button type="submit" className="flex-1 bg-emerald-600 text-white py-5 rounded-2xl font-black shadow-xl shadow-emerald-50 hover:bg-emerald-700 transition active:scale-95">نشر العرض</button>
                <button type="button" onClick={() => setShowAddModal(false)} className="flex-1 bg-gray-100 text-gray-500 font-black py-5 rounded-2xl transition">إلغاء</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Marketplace;
