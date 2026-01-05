
import React, { useState, useMemo } from 'react';
import { Medicine, User, Order, OrderType, FlashSale, MarketplaceItem, UserRole } from '../types';

interface PharmacistDashboardProps {
  currentUser: User;
  medicines: Medicine[];
  flashSales: FlashSale[];
  marketplaceItems: MarketplaceItem[];
  orders: Order[];
  onOrder: (order: Order) => void;
}

const PharmacistDashboard: React.FC<PharmacistDashboardProps> = ({ 
  currentUser, 
  medicines, 
  flashSales, 
  marketplaceItems,
  orders, 
  onOrder 
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [view, setView] = useState<'shop' | 'invoices' | 'cart'>('shop');
  
  const [directCart, setDirectCart] = useState<Record<string, number>>({});
  const [marketCart, setMarketCart] = useState<Record<string, number>>({});

  const filteredMedicines = useMemo(() => {
    if (!searchTerm) return [];
    return medicines.filter(m => m.name.toLowerCase().includes(searchTerm.toLowerCase()));
  }, [searchTerm, medicines]);

  const groupedMeds = useMemo(() => {
    const groups: Record<string, Medicine[]> = {};
    filteredMedicines.forEach(m => {
      if (!groups[m.name]) groups[m.name] = [];
      groups[m.name].push(m);
    });
    return groups;
  }, [filteredMedicines]);

  const updateDirectCart = (medId: string, qty: number) => {
    setDirectCart(prev => ({ ...prev, [medId]: Math.max(0, qty) }));
  };

  const updateMarketCart = (itemId: string, qty: number) => {
    setMarketCart(prev => ({ ...prev, [itemId]: Math.max(0, qty) }));
  };

  const cartByWarehouse = useMemo(() => {
    const groups: Record<string, { warehouseName: string, items: any[] }> = {};
    Object.keys(directCart).forEach(id => {
      if (directCart[id] > 0) {
        const m = medicines.find(med => med.id === id) || flashSales.find(fs => fs.id === id);
        if (m) {
          if (!groups[m.warehouseId]) {
            groups[m.warehouseId] = { warehouseName: m.warehouseName, items: [] };
          }
          groups[m.warehouseId].items.push({ ...m, quantity: directCart[id] });
        }
      }
    });
    return groups;
  }, [directCart, medicines, flashSales]);

  const checkoutWarehouse = (warehouseId: string) => {
    const group = cartByWarehouse[warehouseId];
    if (!group) return;

    const items = group.items.map(it => ({
      medicineId: it.id,
      name: it.name,
      quantity: it.quantity,
      price: it.officialPrice,
      discount: it.discount
    }));

    const total = items.reduce((sum, it) => sum + (it.price * (1 - it.discount / 100)) * it.quantity, 0);

    onOrder({
      id: 'INV-' + Math.random().toString(36).substr(2, 6).toUpperCase(),
      type: OrderType.DIRECT,
      pharmacistId: currentUser.id,
      pharmacistName: currentUser.entityName,
      warehouseId: warehouseId,
      items,
      totalPrice: total,
      createdAt: new Date().toISOString()
    });

    const newCart = { ...directCart };
    group.items.forEach(it => delete newCart[it.id]);
    setDirectCart(newCart);
    alert(`تم إرسال الفاتورة لمخزن ${group.warehouseName} بنجاح!`);
  };

  const checkoutMarketItem = (itemId: string) => {
    const item = marketplaceItems.find(i => i.id === itemId);
    const qty = marketCart[itemId];
    if (!item || !qty) return;

    onOrder({
      id: 'MKT-' + Math.random().toString(36).substr(2, 6).toUpperCase(),
      type: OrderType.MARKETPLACE,
      pharmacistId: currentUser.id,
      pharmacistName: currentUser.entityName,
      items: [{
        medicineId: item.id,
        name: item.itemName,
        quantity: qty,
        price: item.price,
        discount: item.discount
      }],
      totalPrice: (item.price * (1 - item.discount / 100)) * qty,
      createdAt: new Date().toISOString()
    });

    const newCart = { ...marketCart };
    delete newCart[itemId];
    setMarketCart(newCart);
    alert(`تم إتمام طلب الشراء من سوق المشتريات للصنف: ${item.itemName}`);
  };

  const handleCheckoutAll = () => {
    Object.keys(cartByWarehouse).forEach(wid => checkoutWarehouse(wid));
    Object.keys(marketCart).forEach(id => {
      if (marketCart[id] > 0) checkoutMarketItem(id);
    });
    setView('invoices');
  };

  const myInvoices = orders.filter(o => o.pharmacistId === currentUser.id);
  const cartItemCount = (Object.values(directCart) as number[]).filter(q => q > 0).length + 
                        (Object.values(marketCart) as number[]).filter(q => q > 0).length;

  return (
    <div className="space-y-8 pb-32">
      <div className="bg-white p-6 rounded-[2.5rem] shadow-sm border border-gray-100 flex flex-wrap gap-4 justify-between items-center">
        <div>
          <h2 className="text-2xl font-black text-gray-900">{currentUser.entityName}</h2>
          <div className="flex items-center gap-2 mt-1">
            <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
            <p className="text-gray-400 text-sm font-bold">كود الصيدلية: {currentUser.code}</p>
          </div>
        </div>
        <div className="flex bg-gray-100 p-1.5 rounded-2xl">
          <button onClick={() => setView('shop')} className={`px-6 py-2 rounded-xl text-xs font-black transition-all ${view === 'shop' ? 'bg-white text-emerald-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>المتجر</button>
          <button onClick={() => setView('invoices')} className={`px-6 py-2 rounded-xl text-xs font-black transition-all ${view === 'invoices' ? 'bg-white text-emerald-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>الفواتير</button>
          <button onClick={() => setView('cart')} className={`px-6 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-2 ${view === 'cart' ? 'bg-white text-emerald-600 shadow-sm' : 'text-gray-500'}`}>
            العربة
            {cartItemCount > 0 && <span className="bg-emerald-600 text-white w-5 h-5 rounded-full flex items-center justify-center text-[10px]">{cartItemCount}</span>}
          </button>
        </div>
      </div>

      {view === 'shop' && (
        <>
          {flashSales.length > 0 && (
            <section className="space-y-4">
              <div className="flex items-center gap-2 text-emerald-600">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z" clipRule="evenodd" /></svg>
                <h3 className="text-xl font-black uppercase italic tracking-tighter">Flash Sales عروض خضراء</h3>
              </div>
              <div className="flex gap-4 overflow-x-auto pb-4 custom-scrollbar">
                {flashSales.map(sale => (
                  <div key={sale.id} className="min-w-[280px] bg-gradient-to-br from-emerald-900 to-emerald-700 p-6 rounded-[2.5rem] text-white shadow-xl relative overflow-hidden group">
                    <p className="text-[10px] font-bold text-emerald-200 mb-1">{sale.warehouseName}</p>
                    <h4 className="text-lg font-bold truncate mb-3">{sale.name}</h4>
                    <div className="flex items-end gap-2 mb-6">
                      <span className="text-4xl font-black text-white">%{sale.discount}</span>
                      <span className="text-xs line-through text-emerald-400 mb-1.5">%{sale.originalDiscount}</span>
                    </div>
                    <button 
                      onClick={() => updateDirectCart(sale.id, (directCart[sale.id] || 0) + 1)}
                      className="w-full bg-white text-emerald-900 font-black py-3 rounded-2xl text-sm active:scale-95 transition shadow-lg"
                    >أضف للعربة</button>
                  </div>
                ))}
              </div>
            </section>
          )}

          <div className="space-y-6">
            <div className="bg-white p-2 rounded-3xl shadow-sm border border-gray-100 flex items-center">
              <div className="w-14 h-14 flex items-center justify-center text-gray-300">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
              </div>
              <input 
                type="text" 
                placeholder="ابحث عن دواء لمقارنة خصومات المخازن..."
                className="flex-1 px-4 py-4 bg-transparent outline-none text-lg font-bold"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {(Object.entries(groupedMeds) as [string, Medicine[]][]).map(([name, meds]) => (
                <div key={name} className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden">
                  <div className="bg-emerald-50/30 px-8 py-5 border-b border-gray-50 flex justify-between items-center">
                    <h3 className="font-black text-gray-900 text-lg">{name}</h3>
                    <div className="bg-emerald-500 text-white px-4 py-1.5 rounded-full text-xs font-black shadow-sm">
                      %{meds[0].discount} أفضل خصم
                    </div>
                  </div>
                  <div className="divide-y divide-gray-50">
                    {meds.map(m => (
                      <div key={m.id} className="p-6 flex items-center justify-between group hover:bg-emerald-50/20 transition">
                        <div className="flex-1">
                          <p className="font-black text-gray-800">{m.warehouseName}</p>
                          <div className="flex items-center gap-3 mt-1">
                            <span className="text-xs font-black text-emerald-600">%{m.discount} خصم</span>
                            <span className="text-xs text-gray-400">السعر: <span className="text-gray-900 font-black">{(m.officialPrice * (1 - m.discount/100)).toFixed(2)} ج.م</span></span>
                          </div>
                        </div>
                        <div className="flex items-center gap-4 bg-white border border-gray-100 p-1.5 rounded-2xl shadow-sm">
                          <button onClick={() => updateDirectCart(m.id, (directCart[m.id] || 0) - 1)} className="w-9 h-9 rounded-xl text-gray-400 hover:bg-gray-100 flex items-center justify-center transition font-black">-</button>
                          <span className="w-6 text-center text-sm font-black">{directCart[m.id] || 0}</span>
                          <button onClick={() => updateDirectCart(m.id, (directCart[m.id] || 0) + 1)} className="w-9 h-9 rounded-xl text-emerald-600 hover:bg-emerald-50 flex items-center justify-center transition font-black">+</button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {view === 'cart' && (
        <div className="max-w-4xl mx-auto space-y-8">
          <div className="flex justify-between items-center">
            <h3 className="text-2xl font-black text-gray-900 flex items-center gap-3">
              <svg className="w-8 h-8 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" /></svg>
              مراجعة فواتير العربة
            </h3>
            {cartItemCount > 0 && (
              <button 
                onClick={handleCheckoutAll}
                className="bg-emerald-600 text-white px-8 py-3 rounded-2xl font-black shadow-lg hover:bg-emerald-700 active:scale-95 transition"
              >
                تأكيد وإرسال الجميع
              </button>
            )}
          </div>

          {cartItemCount === 0 ? (
            <div className="text-center py-32 bg-white rounded-[3rem] shadow-sm border border-gray-100">
              <div className="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-6">
                <svg className="w-10 h-10 text-emerald-200" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
              </div>
              <p className="text-gray-400 font-black">العربة فارغة حالياً</p>
              <button onClick={() => setView('shop')} className="mt-4 text-emerald-600 font-black hover:underline">اذهب للتسوق</button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-8">
              {Object.keys(cartByWarehouse).map(wid => {
                const group = cartByWarehouse[wid];
                const total = group.items.reduce((sum, it) => sum + (it.officialPrice * (1 - it.discount/100) * it.quantity), 0);
                return (
                  <div key={wid} className="bg-white rounded-[2.5rem] shadow-md border border-emerald-100 overflow-hidden">
                    <div className="bg-emerald-50 px-8 py-5 border-b border-emerald-100 flex justify-between items-center">
                      <div>
                        <p className="text-xs font-black text-emerald-400 uppercase tracking-widest">فاتورة مخزن (مسودة)</p>
                        <h4 className="font-black text-emerald-900 text-lg">{group.warehouseName}</h4>
                      </div>
                      <button 
                        onClick={() => checkoutWarehouse(wid)}
                        className="bg-emerald-600 text-white px-5 py-2 rounded-xl text-xs font-black hover:bg-emerald-700 transition shadow-md"
                      >
                        إرسال هذه الفاتورة
                      </button>
                    </div>
                    <div className="p-8 space-y-4">
                      {group.items.map(it => (
                        <div key={it.id} className="flex justify-between items-center text-sm border-b border-gray-50 pb-4 last:border-0 last:pb-0">
                          <div>
                            <p className="font-black text-gray-800">{it.name}</p>
                            <p className="text-xs text-gray-400 font-bold">الخصم: %{it.discount}</p>
                          </div>
                          <div className="flex items-center gap-6">
                            <span className="text-xs font-black text-gray-400">× {it.quantity}</span>
                            <span className="font-black text-gray-900">{(it.officialPrice * (1-it.discount/100) * it.quantity).toFixed(2)} ج.م</span>
                          </div>
                        </div>
                      ))}
                      <div className="pt-6 border-t border-dashed border-emerald-100 flex justify-between items-center font-black">
                        <span className="text-gray-400 text-xs uppercase tracking-widest">إجمالي المخزن</span>
                        <span className="text-xl text-emerald-600">{total.toFixed(2)} ج.م</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {view === 'invoices' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {myInvoices.map(inv => (
            <div key={inv.id} className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100 relative overflow-hidden">
              <div className={`absolute top-0 right-0 w-2 h-full bg-emerald-500`}></div>
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h4 className="font-black text-gray-900 text-xl">فـاتـورة #{inv.id}</h4>
                  <p className="text-[10px] text-gray-400 font-black uppercase tracking-tighter mt-1">{new Date(inv.createdAt).toLocaleString('ar-EG')}</p>
                </div>
                <span className={`text-[10px] font-black px-4 py-1.5 rounded-full bg-emerald-50 text-emerald-600 shadow-sm border border-emerald-100`}>
                  مباشر
                </span>
              </div>
              <div className="space-y-3 mb-8">
                {inv.items.map((it, i) => (
                  <div key={i} className="flex justify-between text-sm text-gray-600 font-bold">
                    <span>{it.name} <span className="text-[10px] text-gray-400 bg-gray-50 px-1.5 py-0.5 rounded">×{it.quantity}</span></span>
                    <span className="font-black text-emerald-900">{(it.price * (1-it.discount/100) * it.quantity).toFixed(2)} ج.م</span>
                  </div>
                ))}
              </div>
              <div className="pt-6 border-t border-dashed border-gray-100 flex justify-between items-center">
                <span className="text-gray-400 text-[10px] font-black uppercase tracking-widest">الإجمالي النهائي</span>
                <span className="text-2xl font-black text-emerald-600">{inv.totalPrice.toFixed(2)} <span className="text-xs">ج.م</span></span>
              </div>
            </div>
          ))}
          {myInvoices.length === 0 && (
            <div className="col-span-full py-20 text-center text-gray-300 font-black bg-white rounded-[3rem] border-2 border-dashed border-emerald-50">
              لا توجد فواتير صادرة حالياً.
            </div>
          )}
        </div>
      )}

      {view !== 'cart' && cartItemCount > 0 && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 w-[90%] max-w-md z-[100] animate-bounce-in">
          <button 
            onClick={() => setView('cart')}
            className="w-full bg-emerald-600 text-white p-6 rounded-[2.5rem] shadow-2xl shadow-emerald-200 flex items-center justify-between group"
          >
            <div className="flex items-center gap-4 text-right">
              <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center group-hover:rotate-12 transition-transform">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" /></svg>
              </div>
              <div>
                <p className="font-black text-lg leading-none">مراجعة الفواتير</p>
                <p className="text-emerald-100 text-xs mt-1 font-bold">{cartItemCount} أصناف في العربة</p>
              </div>
            </div>
            <svg className="w-6 h-6 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" /></svg>
          </button>
        </div>
      )}
    </div>
  );
};

export default PharmacistDashboard;
