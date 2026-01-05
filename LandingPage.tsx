
import React from 'react';
import { FlashSale } from '../types';

interface LandingPageProps {
  onStart: () => void;
  flashSales: FlashSale[];
}

const LandingPage: React.FC<LandingPageProps> = ({ onStart, flashSales }) => {
  return (
    <div className="min-h-screen bg-white font-['Cairo']">
      {/* Navigation */}
      <nav className="h-20 border-b border-emerald-50 sticky top-0 bg-white/90 backdrop-blur-md z-50 flex items-center">
        <div className="max-w-7xl mx-auto px-6 w-full flex justify-between items-center">
          <div className="text-2xl font-black text-emerald-600 tracking-tighter">DawaaConnect</div>
          <button onClick={onStart} className="bg-emerald-600 text-white px-8 py-2.5 rounded-full font-black text-sm shadow-lg shadow-emerald-100 hover:bg-emerald-700 transition">دخول المنصة</button>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-20 pb-32 px-6">
        <div className="max-w-7xl mx-auto text-center">
          <h1 className="text-5xl md:text-7xl font-black text-gray-900 mb-8 leading-tight">
            سوق الدواء الذكي <br />
            <span className="text-emerald-600">بين يديك الآن</span>
          </h1>
          <p className="text-xl text-gray-500 max-w-2xl mx-auto mb-12 font-bold">
            قارن خصومات المخازن، ارفع قوائمك بالذكاء الاصطناعي، وبع رواكد صيدليتك في أكبر سوق دوائي مجهول في مصر.
          </p>
          <button onClick={onStart} className="px-12 py-5 bg-emerald-600 text-white rounded-2xl font-black text-xl shadow-2xl shadow-emerald-200 hover:translate-y-[-4px] transition-all">ابدأ رحلتك مجاناً</button>
          
          <div className="mt-20 relative max-w-5xl mx-auto">
            <div className="absolute -inset-10 bg-emerald-400/10 blur-[100px] rounded-full"></div>
            <div className="relative bg-white p-4 rounded-[3rem] shadow-[0_50px_100px_-20px_rgba(5,150,105,0.15)] border border-emerald-50">
              <img src="https://images.unsplash.com/photo-1586015555751-63bb77f4322a?auto=format&fit=crop&q=80&w=1200" alt="Pharmacy Tech" className="w-full h-[450px] object-cover rounded-[2.5rem]" />
              <div className="absolute inset-0 bg-gradient-to-t from-emerald-900/40 to-transparent flex items-end p-12 rounded-[2.5rem]">
                <div className="text-right text-white">
                  <h3 className="text-3xl font-black mb-2 drop-shadow-lg">دقة.. سرعة.. خصوصية</h3>
                  <p className="font-bold text-emerald-50 drop-shadow-md">نحن هنا لنغير طريقة تعامل الصيدلي مع المخازن للأبد.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Flash Sales Section */}
      <section className="py-24 bg-emerald-50/50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex justify-between items-end mb-12">
            <div>
              <h2 className="text-4xl font-black text-gray-900">عروض فلاش سيل ⚡</h2>
              <p className="text-emerald-600 font-bold mt-2">خصومات استثنائية من كبرى المخازن لفترة محدودة</p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {flashSales.map((sale, i) => (
              <div key={i} className="bg-white p-8 rounded-[2.5rem] shadow-xl shadow-emerald-900/5 border border-emerald-50 group hover:border-emerald-500 transition-all cursor-pointer" onClick={onStart}>
                <span className="bg-emerald-600 text-white px-3 py-1 rounded-lg text-xs font-black mb-4 inline-block">-%{sale.discount}</span>
                <h4 className="text-xl font-black text-gray-800 mb-1">{sale.name}</h4>
                <p className="text-gray-400 text-xs font-bold mb-6">مخزن: {sale.warehouseName}</p>
                <div className="flex justify-between items-center">
                  <span className="text-xl font-black text-emerald-600">{(100 * (1 - sale.discount/100)).toFixed(2)} ج.م</span>
                  <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories Grid */}
      <section className="py-32 bg-white">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <h2 className="text-4xl font-black mb-16">تصفح حسب تصنيفات الدواء</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { n: 'أدوية مزمنة', i: '🧪', c: 'bg-green-50' },
              { n: 'مضادات حيوية', i: '💊', c: 'bg-emerald-50' },
              { n: 'تجميل وجلدية', i: '✨', c: 'bg-green-50' },
              { n: 'فيتامينات', i: '⚡', c: 'bg-emerald-50' }
            ].map((cat, i) => (
              <div key={i} onClick={onStart} className={`${cat.c} p-10 rounded-[3rem] hover:scale-105 transition cursor-pointer`}>
                <div className="text-6xl mb-6">{cat.i}</div>
                <h4 className="text-xl font-black">{cat.n}</h4>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="bg-gray-900 text-white py-20 px-6">
        <div className="max-w-7xl mx-auto text-center">
          <div className="text-3xl font-black text-emerald-500 mb-4">DawaaConnect</div>
          <p className="text-gray-400 max-w-md mx-auto mb-12 font-bold">نحن نبني مستقبل التجارة الدوائية في مصر بأحدث تقنيات الذكاء الاصطناعي.</p>
          <p className="text-gray-600 text-sm">&copy; {new Date().getFullYear()} DawaaConnect. جميع الحقوق محفوظة.</p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
