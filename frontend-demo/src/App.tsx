import {Route, Routes} from 'react-router-dom';
import {AppShell, ToastProvider} from './components/Common';
import {Admin} from './pages/AdminPages';
import {About, Account, Bag, Collections, Contact, Counter, Home, Jobs, Login, ProductDetail, Products, Register, Saved, SearchPage, Services, SupplierDetail, Talent, Weather} from './pages/PublicPages';

export default function App() {
  return (
    <ToastProvider>
      <Routes>
        <Route path="/admin/*" element={<Admin />} />
        <Route path="/*" element={<PublicApp />} />
      </Routes>
    </ToastProvider>
  );
}

function PublicApp() {
  return (
    <AppShell>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/collections" element={<Collections />} />
        <Route path="/products" element={<Products />} />
        <Route path="/products/:id" element={<ProductDetail />} />
        <Route path="/bag" element={<Bag />} />
        <Route path="/saved" element={<Saved />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/suppliers/:id" element={<SupplierDetail />} />
        <Route path="/account" element={<Account />} />
        <Route path="/services" element={<Services />} />
        <Route path="/jobs" element={<Jobs />} />
        <Route path="/talent" element={<Talent />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/counter" element={<Counter />} />
        <Route path="/weather" element={<Weather />} />
      </Routes>
    </AppShell>
  );
}
