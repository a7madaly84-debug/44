
import { db, isFirebaseConfigured } from '../firebaseConfig';
import { 
  collection, 
  addDoc, 
  onSnapshot,
  query,
  orderBy,
  limit
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";
import { User, Medicine, Order, MarketplaceItem } from '../types';

// نظام المحاكاة للتجربة المحلية
const getLocalData = (key: string) => JSON.parse(localStorage.getItem(key) || '[]');
const saveLocalData = (key: string, data: any) => localStorage.setItem(key, JSON.stringify(data));

export const saveUser = async (user: User) => {
  if (isFirebaseConfigured && db) {
    try {
      await addDoc(collection(db, "users"), user);
    } catch (e) { console.error("Error adding user: ", e); }
  } else {
    const users = getLocalData('mock_users');
    users.push(user);
    saveLocalData('mock_users', users);
  }
};

export const subscribeToMedicines = (callback: (meds: Medicine[]) => void) => {
  if (isFirebaseConfigured && db) {
    return onSnapshot(collection(db, "medicines"), (snapshot) => {
      const meds = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Medicine));
      callback(meds);
    });
  } else {
    const mockMeds = getLocalData('mock_medicines');
    callback(mockMeds);
    return () => {};
  }
};

export const createOrder = async (order: Order) => {
  if (isFirebaseConfigured && db) {
    await addDoc(collection(db, "orders"), order);
  } else {
    const orders = getLocalData('mock_orders');
    orders.push(order);
    saveLocalData('mock_orders', orders);
  }
};

export const subscribeToMarketplace = (callback: (items: MarketplaceItem[]) => void) => {
  if (isFirebaseConfigured && db) {
    const q = query(collection(db, "marketplace"), orderBy("createdAt", "desc"));
    return onSnapshot(q, (snapshot) => {
      const items = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as MarketplaceItem));
      callback(items);
    });
  } else {
    callback(getLocalData('mock_marketplace'));
    return () => {};
  }
};

export const saveMarketplaceItem = async (item: MarketplaceItem) => {
  if (isFirebaseConfigured && db) {
    await addDoc(collection(db, "marketplace"), item);
  } else {
    const items = getLocalData('mock_marketplace');
    items.push(item);
    saveLocalData('mock_marketplace', items);
  }
};

export const saveMedicines = async (meds: Medicine[]) => {
  if (isFirebaseConfigured && db) {
    for (const med of meds) {
      await addDoc(collection(db, "medicines"), med);
    }
  } else {
    const currentMeds = getLocalData('mock_medicines');
    saveLocalData('mock_medicines', [...currentMeds, ...meds]);
  }
};
