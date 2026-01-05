
import React, { useState } from 'react';
import { Medicine, Order, User, FlashSale } from '../types';
import { parseMedicineList } from '../services/geminiService';

interface WarehouseDashboardProps {
  currentUser: User;
  medicines: Medicine[];
  flashSales: FlashSale[];
  orders: Order[];
  onUpload: (newMeds: Medicine[]) => void;
  onUpdateFlashSales: (sales: FlashSale[]) => void;
}

const WarehouseDashboard: React.FC<WarehouseDashboardProps> = ({ currentUser, medicines, flashSales, orders, onUpload, onUpdateFlashSales }) => {
  const [isUploading, setIsUploading] = useState(false);
  const [view, setView] = useState<'inventory' | 'orders' | 'flash'>('inventory');
  const [showFlashModal, setShowFlashModal] = useState(false);
  const [flashForm, setFlashForm] = useState({ medicineId: '', discount: 0 });

  const myInventory = medicines.filter(m => m.warehouseId === currentUser.id);
  const myOrders = orders.filter(o => o.warehouseId === currentUser.id);
  const myFlashSales = flashSales.filter(s => s.warehouseId === currentUser.id);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    try {
      const reader = new FileReader();
      reader.onload = async (event) => {
        const base64 = (event.target?.result as string).split(',')[1];
        const parsed = await parseMedicineList(base64);
        const newMeds: Medicine[] = parsed.map((item: any) => ({
          id: Math.random().toString(36).substr(2, 9),
          name: item.name,
          officialPrice: item.officialPrice,
          discount: item.discount,
          warehouseId: currentUser.id,
          warehouseName: currentUser.entityName
        }));
        onUpload(newMeds);
        alert(`تم رفع ${newMeds.length} صنف!`);
      };
      reader.readAsDataURL(file);
    } catch (error) {
      alert("خطأ في القراءة");
    } finally { setIsUploading(false); }
  };

  const createFlashSale = () => {
    const med = myInventory.find(m => m.id === flashForm.medicineId);
    if (!med) return;
    const newSale: FlashSale = {
      ...med,
      originalDiscount: med.discount,
      discount: flashForm.discount,
      endTime: new Date(Date.now() + 3600000).toISOString()
    };
    onUpdateFlashSales([...flashSales, newSale]);
    setShowFlashModal(false);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-gray-100 flex flex-wrap gap-4 justify-between items-center">
        <div>
          <h2 className="text-2xl font-black text-emerald-900">{currentUser.entityName}</h2>
          <p className="text-gray-400 text-sm font-bold">كود المخزن: <span className="font-mono text-emerald-600">{currentUser.code}</span></p>
        </div>
        <div className="flex bg-gray-100 p-1.5 rounded-2xl">
          <button onClick={() => setView('inventory')} className={`px-5 py-2 rounded-xl text-xs font-black transition-all ${view === 'inventory' ? 'bg-white text-emerald-600 shadow-sm' : 'text-gray-500'}`}>الأصناف</button>
          <button onClick={() => setView('flash')} className={`px-5 py-2 rounded-xl text-xs font-black transition-all ${view === 'flash' ? 'bg-white text-emerald-600 shadow-sm' : 'text-gray-500'}`}>الفلاش سيل</button>
          <button onClick={() => setView('orders')} className={`px-5 py-2 rounded-xl text-xs font-black transition-all ${view === 'orders' ? 'bg-white text-emerald-600 shadow-sm' : 'text-gray-500'}`}>الطلبيات ({myOrders.length})</button>
        </div>
      </div>

      {view === 'inventory' && (
        <div className="space-y-6">
          <div className="bg-emerald-600 p-10 rounded-[2.5rem] text-center text-white shadow-xl shadow-emerald-50 relative overflow-hidden">
            <h3 className="text-2xl font-black mb-2">تحديث القائمة الشاملة</h3>
            <p className="text-emerald-100 mb-8 text-sm max-w-md mx-auto font-bold italic">ارفع ملف القائمة وسيقوم الذكاء الاصطناعي بتنظيم الأسعار فوراً.</p>
            <label className={`inline-flex items-center px-10 py-4 rounded-2xl cursor-pointer bg-white text-emerald-600 font-black shadow-lg hover:bg-emerald-50 transition ${isUploading ? 'opacity-50' : ''}`}>
              {isUploading ? 'جاري التحليل...' : 'رفع القائمة (PDF / Image)'}
              <input type="file" className="hidden" accept="image/*,application/pdf" onChange={handleFileUpload} disabled={isUploading} />
            </label>
          </div>

          <div className="bg-white rounded-[2rem] shadow-sm border border-gray-100 overflow-hidden">
            <table className="w-full text-right text-sm">
              <thead className="bg-emerald-50/30 border-b border-emerald-50">
                <tr>
                  <th className="px-6 py-5 font-black text-emerald-900">اسم الصنف</th>
                  <th className="px-6 py-5 font-black text-emerald-900 text-center">الخصم العادي</th>
                  <th className="px-6 py-5 font-black text-emerald-900 text-left">السعر النهائي</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {myInventory.map(item => (
                  <tr key={item.id} className="hover:bg-emerald-50/10 transition">
                    <td className="px-6 py-4 font-black text-gray-800">{item.name}</td>
                    <td className="px-6 py-4 text-center text-emerald-600 font-black">%{item.discount}</td>
                    <td className="px-6 py-4 text-left font-black text-gray-900">{(item.officialPrice * (1 - item.discount / 100)).toFixed(2)} ج.م</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {view === 'flash' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-xl font-black text-emerald-600">عروض الفلاش سيل النشطة</h3>
            <button 
              onClick={() => setShowFlashModal(true)}
              className="bg-emerald-600 text-white px-6 py-2 rounded-xl font-black shadow-lg shadow-emerald-50"
            >+ إنشاء عرض جديد</button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {myFlashSales.map(sale => (
              <div key={sale.id} className="bg-white p-6 rounded-[2rem] shadow-sm border-2 border-emerald-50 relative group">
                <button 
                  onClick={() => onUpdateFlashSales(flashSales.filter(fs => fs.id !== sale.id))}
                  className="absolute top-4 left-4 text-gray-300 hover:text-red-500 transition"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                </button>
                <h4 className="font-black text-emerald-900 mb-2">{sale.name}</h4>
                <div className="flex items-center gap-2 mb-4">
                  <span className="bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full text-[10px] font-black">%{sale.discount} فلاش</span>
                  <span className="text-[10px] text-gray-300 line-through">%{sale.originalDiscount}</span>
                </div>
                <div className="h-1.5 bg-gray-50 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500 w-full animate-pulse"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {view === 'orders' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {myOrders.map(order => (
            <div key={order.id} className="bg-white p-6 rounded-[2rem] shadow-sm border border-emerald-50">
              <div className="flex justify-between items-center mb-4">
                <h4 className="font-black text-emerald-900">{order.pharmacistName}</h4>
                <span className="text-[10px] font-black bg-emerald-50 text-emerald-600 px-2 py-1 rounded-lg border border-emerald-100">#{order.id}</span>
              </div>
              <div className="space-y-2 mb-6">
                {order.items.map((it, idx) => (
                  <div key={idx} className="flex justify-between text-xs text-gray-500 font-bold">
                    <span>{it.name}</span>
                    <span className="font-black text-emerald-800">{it.quantity} قطعة</span>
                  </div>
                ))}
              </div>
              <div className="flex justify-between items-center pt-4 border-t border-gray-50">
                <span className="text-gray-400 text-[10px] font-black uppercase tracking-widest">إجمالي الطلبية</span>
                <span className="text-lg font-black text-emerald-600">{order.totalPrice.toFixed(2)} ج.م</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {showFlashModal && (
        <div className="fixed inset-0 bg-emerald-900/40 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-[2.5rem] p-8 animate-bounce-in shadow-2xl">
            <h3 className="text-2xl font-black mb-6 text-emerald-700">إطلاق عرض فلاش سيل</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-black text-gray-400 mb-2 uppercase tracking-widest">اختر الصنف من مخزنك</label>
                <select 
                  className="w-full px-5 py-3 border border-gray-100 bg-gray-50 rounded-2xl outline-none focus:ring-2 focus:ring-emerald-500 font-bold"
                  value={flashForm.medicineId}
                  onChange={e => setFlashForm({...flashForm, medicineId: e.target.value})}
                >
                  <option value="">-- اختر صنف --</option>
                  {myInventory.map(m => <option key={m.id} value={m.id}>{m.name} (%{m.discount})</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-black text-gray-400 mb-2 uppercase tracking-widest">الخصم الجديد (%)</label>
                <input 
                  type="number"
                  className="w-full px-5 py-3 border border-gray-100 bg-gray-50 rounded-2xl outline-none focus:ring-2 focus:ring-emerald-500 font-bold"
                  placeholder="مثال: 45"
                  onChange={e => setFlashForm({...flashForm, discount: parseFloat(e.target.value)})}
                />
              </div>
              <div className="flex gap-3 pt-4">
                <button onClick={createFlashSale} className="flex-1 bg-emerald-600 text-white font-black py-4 rounded-2xl shadow-lg active:scale-95 transition">إطلاق العرض!</button>
                <button onClick={() => setShowFlashModal(false)} className="flex-1 bg-gray-100 text-gray-500 font-black py-4 rounded-2xl transition">إلغاء</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default WarehouseDashboard;
