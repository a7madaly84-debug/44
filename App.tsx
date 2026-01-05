
import React, { useState, useEffect } from 'react';
import { User, UserRole, UserStatus, Medicine, Order, MarketplaceItem, OrderType, FlashSale } from './types';
import Login from './components/Login';
import Layout from './components/Layout';
import LandingPage from './components/LandingPage';
import PharmacistDashboard from './components/PharmacistDashboard';
import WarehouseDashboard from './components/WarehouseDashboard';
import AdminDashboard from './components/AdminDashboard';
import Marketplace from './components/Marketplace';
import { 
  subscribeToMedicines, 
  subscribeToMarketplace, 
  createOrder, 
  saveUser, 
  saveMedicines, 
  saveMarketplaceItem 
} from './services/firebaseService';
import { isFirebaseConfigured } from './firebaseConfig';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [showLogin, setShowLogin] = useState(false);
  const [users, setUsers] = useState<User[]>([]); 
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [flashSales, setFlashSales] = useState<FlashSale[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [marketplaceItems, setMarketplaceItems] = useState<MarketplaceItem[]>([]);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'marketplace' | 'admin'>('dashboard');

  useEffect(() => {
    if (!isFirebaseConfigured) {
      const localUsers = JSON.parse(localStorage.getItem('mock_users') || '[]');
      if (localUsers.length === 0) {
        const initial = [
          { id: '1', code: 'ADM-001', name: 'أحمد الإداري', phone: '01000000000', role: UserRole.ADMIN, status: UserStatus.APPROVED, entityName: 'إدارة DawaaConnect' },
        ];
        localStorage.setItem('mock_users', JSON.stringify(initial));
        setUsers(initial);
      } else {
        setUsers(localUsers);
      }
    }

    const unsubMeds = subscribeToMedicines(setMedicines);
    const unsubMarket = subscribeToMarketplace(setMarketplaceItems);
    
    return () => {
      unsubMeds();
      unsubMarket();
    };
  }, []);

  const handleLogin = (user: User) => {
    if (user.status === UserStatus.PENDING) {
      alert("حسابك في انتظار مراجعة المسؤول.");
      return;
    }
    setCurrentUser(user);
    setShowLogin(false);
  };

  const handleRegister = async (user: User) => {
    await saveUser(user);
    setUsers(prev => [...prev, user]);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setShowLogin(false);
    setActiveTab('dashboard');
  };

  const handleNewOrder = async (order: Order) => {
    await createOrder(order);
    setOrders(prev => [...prev, order]);
  };

  const handleUploadMedicines = async (newMeds: Medicine[]) => {
    await saveMedicines(newMeds);
    setMedicines(prev => [...prev, ...newMeds]);
  };

  const handleAddMarketItem = async (item: MarketplaceItem) => {
    await saveMarketplaceItem(item);
    setMarketplaceItems(prev => [...prev, item]);
  };

  if (!currentUser) {
    if (showLogin) {
      return (
        <div className="relative">
          <button 
            onClick={() => setShowLogin(false)}
            className="absolute top-8 right-8 z-[60] bg-white/90 backdrop-blur shadow-xl px-8 py-3 rounded-full font-black text-emerald-600 border border-emerald-100 hover:bg-emerald-600 hover:text-white transition-all"
          >
            العودة للرئيسية
          </button>
          <Login onLogin={handleLogin} onRegister={handleRegister} users={users} />
        </div>
      );
    }
    
    // إنشاء بيانات فلاش سيل وهمية للعرض في الصفحة الرئيسية إذا لم توجد بيانات
    const demoFlashSales: FlashSale[] = flashSales.length > 0 ? flashSales : [
      { id: 'fs1', name: 'كونجستال أقراص', officialPrice: 30, discount: 45, originalDiscount: 35, warehouseId: 'w1', warehouseName: 'مخزن النيل', endTime: '' },
      { id: 'fs2', name: 'أوجمنتين 1جم', officialPrice: 90, discount: 38, originalDiscount: 25, warehouseId: 'w2', warehouseName: 'مخزن المتحدة', endTime: '' },
      { id: 'fs3', name: 'بانادول إكسترا', officialPrice: 25, discount: 50, originalDiscount: 30, warehouseId: 'w1', warehouseName: 'مخزن النيل', endTime: '' },
      { id: 'fs4', name: 'أوميبرازول 20مجم', officialPrice: 40, discount: 42, originalDiscount: 20, warehouseId: 'w3', warehouseName: 'مخزن ابن سينا', endTime: '' },
    ];

    return <LandingPage onStart={() => setShowLogin(true)} flashSales={demoFlashSales} />;
  }

  return (
    <Layout currentUser={currentUser} onLogout={handleLogout} activeTab={activeTab} setActiveTab={setActiveTab}>
      {!isFirebaseConfigured && (
        <div className="bg-emerald-600 text-white text-[10px] text-center py-2 font-black uppercase tracking-[0.2em]">
          🚀 وضع المحاكاة النشط: DawaaConnect Demo Mode
        </div>
      )}
      
      {activeTab === 'dashboard' && currentUser.role === UserRole.PHARMACIST && (
        <PharmacistDashboard 
          currentUser={currentUser} 
          medicines={medicines} 
          flashSales={flashSales} 
          marketplaceItems={marketplaceItems}
          orders={orders} 
          onOrder={handleNewOrder} 
        />
      )}
      {activeTab === 'dashboard' && currentUser.role === UserRole.WAREHOUSE && (
        <WarehouseDashboard 
          currentUser={currentUser} 
          medicines={medicines} 
          flashSales={flashSales}
          orders={orders} 
          onUpload={handleUploadMedicines}
          onUpdateFlashSales={(s) => setFlashSales(s)}
        />
      )}
      {activeTab === 'admin' && currentUser.role === UserRole.ADMIN && (
        <AdminDashboard users={users} setUsers={setUsers} orders={orders} marketplaceItems={marketplaceItems} />
      )}
      {activeTab === 'marketplace' && (
        <Marketplace 
          currentUser={currentUser} 
          items={marketplaceItems} 
          onAddItem={handleAddMarketItem} 
          onAddToCart={(item) => {
            setActiveTab('dashboard');
            alert(`تم إضافة ${item.itemName} للعربة بنجاح!`);
          }}
          users={users}
        />
      )}
    </Layout>
  );
};

export default App;
