
import React, { useState } from 'react';
import { User, UserRole, UserStatus } from '../types';

interface LoginProps {
  onLogin: (user: User) => void;
  onRegister: (user: User) => void;
  users: User[];
}

const Login: React.FC<LoginProps> = ({ onLogin, onRegister, users }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [entityName, setEntityName] = useState('');
  const [role, setRole] = useState<UserRole>(UserRole.PHARMACIST);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isLogin) {
      const user = users.find(u => u.phone === phone);
      if (user) onLogin(user);
      else alert("رقم الهاتف غير مسجل أو كلمة المرور خاطئة");
    } else {
      const newUser: User = {
        id: Math.random().toString(36).substr(2, 9),
        code: (role === UserRole.PHARMACIST ? 'PH-' : 'WH-') + Math.floor(1000 + Math.random() * 9000),
        name,
        phone,
        role,
        status: UserStatus.PENDING,
        entityName
      };
      onRegister(newUser);
      alert("تم تسجيل طلبك، بانتظار موافقة الإدارة.");
      setIsLogin(true);
    }
  };

  const handleGoogleLogin = () => {
    alert("سيتم توجيهك الآن لربط حساب جوجل الخاص بك...");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4 font-['Cairo']">
      <div className="bg-white p-8 rounded-[2.5rem] shadow-xl w-full max-w-md border border-gray-100">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-emerald-600 rounded-2xl mx-auto mb-4 flex items-center justify-center shadow-lg shadow-emerald-100">
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
            </svg>
          </div>
          <h1 className="text-3xl font-black text-emerald-900 mb-1">DawaaConnect</h1>
          <p className="text-gray-400 text-sm font-bold">{isLogin ? 'سجل دخولك برقم الهاتف' : 'ابدأ رحلتك معنا اليوم'}</p>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <>
              <input required placeholder="الاسم الكامل" className="w-full px-5 py-3 border border-gray-100 bg-gray-50 rounded-2xl focus:ring-2 focus:ring-emerald-500 outline-none transition-all font-bold" value={name} onChange={e => setName(e.target.value)} />
              <input required placeholder="اسم المنشأة (صيدلية/مخزن)" className="w-full px-5 py-3 border border-gray-100 bg-gray-50 rounded-2xl focus:ring-2 focus:ring-emerald-500 outline-none transition-all font-bold" value={entityName} onChange={e => setEntityName(e.target.value)} />
              <select className="w-full px-5 py-3 border border-gray-100 bg-gray-50 rounded-2xl focus:ring-2 focus:ring-emerald-500 outline-none transition-all bg-gray-50 font-bold" value={role} onChange={e => setRole(e.target.value as UserRole)}>
                <option value={UserRole.PHARMACIST}>أنا صيدلي</option>
                <option value={UserRole.WAREHOUSE}>أنا صاحب مخزن</option>
              </select>
            </>
          )}
          <input type="tel" required placeholder="رقم الهاتف" className="w-full px-5 py-3 border border-gray-100 bg-gray-50 rounded-2xl focus:ring-2 focus:ring-emerald-500 outline-none transition-all font-bold" value={phone} onChange={e => setPhone(e.target.value)} />
          <input type="password" required placeholder="كلمة المرور" className="w-full px-5 py-3 border border-gray-100 bg-gray-50 rounded-2xl focus:ring-2 focus:ring-emerald-500 outline-none transition-all font-bold" value={password} onChange={e => setPassword(e.target.value)} />
          
          <button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-black py-4 rounded-2xl shadow-lg shadow-emerald-50 transition transform active:scale-95">
            {isLogin ? 'دخول' : 'إنشاء حساب'}
          </button>
        </form>

        <div className="my-6 flex items-center gap-4">
          <div className="h-px bg-gray-100 flex-1"></div>
          <span className="text-gray-300 text-[10px] font-black uppercase tracking-widest">أو</span>
          <div className="h-px bg-gray-100 flex-1"></div>
        </div>

        <button 
          onClick={handleGoogleLogin}
          className="w-full border border-gray-100 hover:bg-gray-50 text-gray-700 font-bold py-3 rounded-2xl transition flex items-center justify-center gap-3 mb-6 shadow-sm"
        >
          <svg className="w-5 h-5" viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.13-.45-4.63H24v9.3h12.91c-.58 2.85-2.2 5.39-4.75 7.14l7.65 5.94c4.44-4.16 7.17-10.24 7.17-17.75z"></path><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24s.92 7.54 2.56 10.78l7.97-6.19z"></path><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.65-5.94c-2.2 1.48-5.01 2.35-8.24 2.35-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path></svg>
          الدخول بجوجل
        </button>

        <div className="text-center">
          <button onClick={() => setIsLogin(!isLogin)} className="text-emerald-600 text-sm font-black hover:underline">
            {isLogin ? 'ليس لديك حساب؟ اشترك الآن' : 'لديك حساب بالفعل؟ سجل دخول'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Login;
