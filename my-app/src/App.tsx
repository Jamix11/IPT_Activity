import { useState, useEffect } from "react";

const API = "http://localhost:8000/api";

type Customer = { id: number; name: string; email: string; phone?: string };
type Product = { id: number; name: string; price: number; stock?: number };
type OrderItem = { id: number; product: number; product_name: string; product_price: number; quantity: number };
type Order = { id: number; customer: number; customer_name?: string; items: OrderItem[]; total?: number; created_at?: string };

type Tab = "customers" | "products" | "orders";

import "./index.css";

function Badge({ children, color }: { children: React.ReactNode; color: string }) {
  return (
    <span className={`inline-block px-3 py-1 text-xs font-bold tracking-wide rounded ${color}`}>
      {children}
    </span>
  );
}

function Card({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) {
  return (
    <div className="bg-slate-900 border border-slate-700 rounded-lg p-6 mb-5 shadow-lg">
      {children}
    </div>
  );
}

function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-slate-900 border border-slate-700 rounded-xl p-9 min-w-96 max-w-2xl w-11/12 shadow-2xl">
        <div className="flex justify-between items-center mb-6">
          <span className="text-lg font-bold text-slate-100 font-serif">{title}</span>
          <button onClick={onClose} className="bg-none border-none text-slate-500 text-2xl cursor-pointer">×</button>
        </div>
        {children}
      </div>
    </div>
  );
}

function InputField({ label, ...props }: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className="mb-4">
      <label className="block text-xs text-slate-400 mb-2 font-semibold tracking-widest uppercase">{label}</label>
      <input {...props} className="w-full bg-slate-950 border border-slate-700 rounded px-3.5 py-2.5 text-slate-100 text-sm outline-none transition-colors focus:border-indigo-500" />
    </div>
  );
}

function Btn({ children, onClick, color = "bg-indigo-600", style }: {
  children: React.ReactNode; onClick?: () => void; color?: string; style?: React.CSSProperties
}) {
  return (
    <button onClick={onClick} className={`${color} text-white border-none rounded px-5 py-2 font-bold text-sm cursor-pointer tracking-wide transition-opacity hover:opacity-85`}>
      {children}
    </button>
  );
}

// ── CUSTOMERS ──────────────────────────────────────────────────────────────────
function Customers() {
  const [data, setData] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", phone: "" });
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);

  const load = () => {
    setLoading(true);
    fetch(`${API}/customers/`)
      .then(r => r.json()).then(setData).catch(() => setData([]))
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  const save = async () => {
    setError("");
    const method = editingId ? "PUT" : "POST";
    const url = editingId ? `${API}/customers/${editingId}/` : `${API}/customers/`;
    const res = await fetch(url, {
      method, headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (res.ok) { setModal(false); setForm({ name: "", email: "", phone: "" }); setEditingId(null); load(); }
    else setError("Failed to save. Check required fields.");
  };

  const edit = (customer: Customer) => {
    setForm({ name: customer.name, email: customer.email, phone: customer.phone || "" });
    setEditingId(customer.id);
    setModal(true);
  };

  const closeModal = () => {
    setModal(false);
    setForm({ name: "", email: "", phone: "" });
    setEditingId(null);
  };

  const del = async (id: number) => {
    if (!confirm("Delete this customer?")) return;
    await fetch(`${API}/customers/${id}/`, { method: "DELETE" });
    load();
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="m-0 text-3xl font-bold text-slate-100 font-serif">Customers</h2>
          <p className="mt-1 text-slate-500 text-sm">{data.length} total records</p>
        </div>
        <Btn onClick={() => { setEditingId(null); setForm({ name: "", email: "", phone: "" }); setModal(true); }}>+ Add Customer</Btn>
      </div>

      {loading ? <p className="text-slate-500">Loading…</p> : (
        data.length === 0
          ? <Card><p className="text-slate-500 m-0">No customers yet. Add one above.</p></Card>
          : data.map(c => (
            <Card key={c.id}>
              <div className="flex justify-between items-center">
                <div>
                  <div className="font-bold text-slate-100 text-base">{c.name}</div>
                  <div className="text-slate-500 text-sm mt-1">{c.email}</div>
                  {c.phone && <div className="text-slate-400 text-xs">{c.phone}</div>}
                </div>
                <div className="flex gap-2 items-center">
                  <Badge color="bg-blue-900">ID #{c.id}</Badge>
                  <Btn color="bg-indigo-600" onClick={() => edit(c)}>Edit</Btn>
                  <Btn color="bg-red-900" onClick={() => del(c.id)}>Delete</Btn>
                </div>
              </div>
            </Card>
          ))
      )}

      {modal && (
        <Modal title={editingId ? "Edit Customer" : "New Customer"} onClose={closeModal}>
          {error && <p className="text-red-400 text-sm mb-3">{error}</p>}
          <InputField label="Full Name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="John Doe" />
          <InputField label="Email" type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="john@email.com" />
          <InputField label="Phone (optional)" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="+1 555 0000" />
          <div className="flex gap-3 mt-2">
            <Btn onClick={save}>{editingId ? "Update Customer" : "Save Customer"}</Btn>
            <Btn color="bg-slate-600" onClick={closeModal}>Cancel</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ── PRODUCTS ───────────────────────────────────────────────────────────────────
function Products() {
  const [data, setData] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ name: "", price: "", stock: "" });
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);

  const load = () => {
    setLoading(true);
    fetch(`${API}/products/`)
      .then(r => r.json()).then(setData).catch(() => setData([]))
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  const save = async () => {
    setError("");
    const method = editingId ? "PUT" : "POST";
    const url = editingId ? `${API}/products/${editingId}/` : `${API}/products/`;
    const res = await fetch(url, {
      method, headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: form.name, price: parseFloat(form.price), stock: parseInt(form.stock) || 0 }),
    });
    if (res.ok) { setModal(false); setForm({ name: "", price: "", stock: "" }); setEditingId(null); load(); }
    else setError("Failed to save. Check required fields.");
  };

  const edit = (product: Product) => {
    setForm({ name: product.name, price: product.price.toString(), stock: (product.stock || 0).toString() });
    setEditingId(product.id);
    setModal(true);
  };

  const closeModal = () => {
    setModal(false);
    setForm({ name: "", price: "", stock: "" });
    setEditingId(null);
  };

  const del = async (id: number) => {
    if (!confirm("Delete this product?")) return;
    await fetch(`${API}/products/${id}/`, { method: "DELETE" });
    load();
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="m-0 text-3xl font-bold text-slate-100 font-serif">Products</h2>
          <p className="mt-1 text-slate-500 text-sm">{data.length} items in catalog</p>
        </div>
        <Btn onClick={() => { setEditingId(null); setForm({ name: "", price: "", stock: "" }); setModal(true); }}>+ Add Product</Btn>
      </div>

      {loading ? <p className="text-slate-500">Loading…</p> : (
        data.length === 0
          ? <Card><p className="text-slate-500 m-0">No products yet. Add one above.</p></Card>
          : <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {data.map(p => (
              <Card key={p.id}>
                <div className="text-xs text-indigo-400 font-bold tracking-widest uppercase mb-2">Product #{p.id}</div>
                <div className="font-bold text-slate-100 text-lg mb-1">{p.name}</div>
                <div className="text-2xl font-bold text-emerald-400 font-mono">${Number(p.price).toFixed(2)}</div>
                {p.stock !== undefined && <div className="text-slate-500 text-xs mt-1">Stock: {p.stock}</div>}
                <div className="mt-4 flex gap-2">
                  <Btn color="bg-indigo-600" onClick={() => edit(p)}>Edit</Btn>
                  <Btn color="bg-red-900" onClick={() => del(p.id)}>Remove</Btn>
                </div>
              </Card>
            ))}
          </div>
      )}

      {modal && (
        <Modal title={editingId ? "Edit Product" : "New Product"} onClose={closeModal}>
          {error && <p className="text-red-400 text-sm mb-3">{error}</p>}
          <InputField label="Product Name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Widget Pro" />
          <InputField label="Price ($)" type="number" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} placeholder="9.99" />
          <InputField label="Stock" type="number" value={form.stock} onChange={e => setForm({ ...form, stock: e.target.value })} placeholder="100" />
          <div className="flex gap-3 mt-2">
            <Btn onClick={save}>{editingId ? "Update Product" : "Save Product"}</Btn>
            <Btn color="bg-slate-600" onClick={closeModal}>Cancel</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ── ORDERS ─────────────────────────────────────────────────────────────────────
function Orders() {
  const [data, setData] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [customerId, setCustomerId] = useState("");
  const [items, setItems] = useState([{ product: "", quantity: "1" }]);
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);

  const load = () => {
    setLoading(true);
    Promise.all([
      fetch(`${API}/orders/`).then(r => r.json()),
      fetch(`${API}/customers/`).then(r => r.json()),
      fetch(`${API}/products/`).then(r => r.json()),
    ]).then(([orders, custs, prods]) => {
      setData(orders); setCustomers(custs); setProducts(prods);
    }).catch(() => { }).finally(() => setLoading(false));
  };
  useEffect(load, []);

  const addItem = () => setItems([...items, { product: "", quantity: "1" }]);
  const removeItem = (i: number) => setItems(items.filter((_, idx) => idx !== i));
  const updateItem = (i: number, field: string, val: string) =>
    setItems(items.map((item, idx) => idx === i ? { ...item, [field]: val } : item));

  const save = async () => {
    setError("");
    const payload = {
      customer: parseInt(customerId),
      items: items.filter(i => i.product).map(i => ({ product: parseInt(i.product), quantity: parseInt(i.quantity) })),
    };
    const method = editingId ? "PUT" : "POST";
    const url = editingId ? `${API}/orders/${editingId}/` : `${API}/orders/`;
    const res = await fetch(url, {
      method, headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) { setModal(false); setCustomerId(""); setItems([{ product: "", quantity: "1" }]); setEditingId(null); load(); }
    else setError("Failed to save order. Check all fields.");
  };

  const edit = (order: Order) => {
    setCustomerId(order.customer.toString());
    setItems(order.items?.map(i => ({ product: i.product.toString(), quantity: i.quantity.toString() })) || []);
    setEditingId(order.id);
    setModal(true);
  };

  const closeModal = () => {
    setModal(false);
    setCustomerId("");
    setItems([{ product: "", quantity: "1" }]);
    setEditingId(null);
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="m-0 text-3xl font-bold text-slate-100 font-serif">Orders</h2>
          <p className="mt-1 text-slate-500 text-sm">{data.length} orders placed</p>
        </div>
        <Btn onClick={() => { setEditingId(null); setCustomerId(""); setItems([{ product: "", quantity: "1" }]); setModal(true); }}>+ New Order</Btn>
      </div>

      {loading ? <p className="text-slate-500">Loading…</p> : (
        data.length === 0
          ? <Card><p className="text-slate-500 m-0">No orders yet.</p></Card>
          : data.map(o => {
            const total = o.items?.reduce((s, i) => s + i.product_price * i.quantity, 0) ?? 0;
            const cust = customers.find(c => c.id === o.customer);
            return (
              <Card key={o.id}>
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <div className="font-bold text-slate-100 text-base">Order #{o.id}</div>
                    <div className="text-slate-500 text-sm">Customer: {cust?.name ?? `#${o.customer}`}</div>
                  </div>
                  <div className="text-right flex flex-col items-end gap-2">
                    <div>
                      <div className="text-xl font-bold text-emerald-400 font-mono">${total.toFixed(2)}</div>
                      <Badge color="bg-blue-900">{o.items?.length ?? 0} item(s)</Badge>
                    </div>
                    <Btn color="bg-indigo-600" onClick={() => edit(o)}>Edit</Btn>
                  </div>
                </div>
                {o.items?.map(item => (
                  <div key={item.id} className="flex justify-between border-t border-slate-800 py-2 text-sm">
                    <span className="text-slate-400">{item.product_name}</span>
                    <span className="text-slate-500">×{item.quantity} @ ${Number(item.product_price).toFixed(2)}</span>
                    <span className="text-slate-100 font-semibold">${(item.product_price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </Card>
            );
          })
      )}

      {modal && (
        <Modal title={editingId ? "Edit Order" : "New Order"} onClose={closeModal}>
          {error && <p className="text-red-400 text-sm mb-3">{error}</p>}
          <div className="mb-4">
            <label className="block text-xs text-slate-400 mb-2 font-semibold tracking-widest uppercase">Customer</label>
            <select value={customerId} onChange={e => setCustomerId(e.target.value)} className="w-full bg-slate-950 border border-slate-700 rounded px-3.5 py-2.5 text-slate-100 text-sm outline-none focus:border-indigo-500">
              <option value="">Select customer…</option>
              {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>

          <div className="mb-3">
            <label className="block text-xs text-slate-400 mb-2 font-semibold tracking-widest uppercase">Items</label>
            {items.map((item, i) => (
              <div key={i} className="flex gap-2 mb-2 items-center">
                <select value={item.product} onChange={e => updateItem(i, "product", e.target.value)} className="flex-1 bg-slate-950 border border-slate-700 rounded px-3.5 py-2.5 text-slate-100 text-sm outline-none focus:border-indigo-500">
                  <option value="">Product…</option>
                  {products.map(p => <option key={p.id} value={p.id}>{p.name} (${p.price})</option>)}
                </select>
                <input type="number" min="1" value={item.quantity} onChange={e => updateItem(i, "quantity", e.target.value)} className="w-20 bg-slate-950 border border-slate-700 rounded px-3.5 py-2.5 text-slate-100 text-sm outline-none focus:border-indigo-500" placeholder="Qty" />
                {items.length > 1 && <button onClick={() => removeItem(i)} className="bg-none border-none text-red-400 cursor-pointer text-xl">×</button>}
              </div>
            ))}
            <button onClick={addItem} className="border border-dashed border-slate-600 rounded bg-transparent text-slate-500 cursor-pointer py-1.5 px-3.5 text-xs w-full hover:border-slate-500">+ Add Item</button>
          </div>

          <div className="flex gap-3 mt-4">
            <Btn onClick={save}>{editingId ? "Update Order" : "Place Order"}</Btn>
            <Btn color="bg-slate-600" onClick={closeModal}>Cancel</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ── APP SHELL ──────────────────────────────────────────────────────────────────
export default function App() {
  const [tab, setTab] = useState<Tab>("customers");

  const tabs: { key: Tab; label: string; icon: string }[] = [
    { key: "customers", label: "Customers", icon: "👤" },
    { key: "products", label: "Products", icon: "📦" },
    { key: "orders", label: "Orders", icon: "🧾" },
  ];

  return (
    <>
      {/* Sidebar */}
      <div className="flex min-h-screen">
        <aside className="w-56 bg-slate-950 border-r border-slate-800 flex flex-col p-8 fixed top-0 left-0 h-screen">
          <div className="pb-8">
            <div className="text-xs tracking-widest text-indigo-500 font-bold uppercase mb-1.5">SchoolExample</div>
            <div className="text-2xl font-bold text-slate-100 font-serif leading-tight">Store<br />Manager</div>
          </div>

          <nav className="flex-1">
            {tabs.map(t => (
              <button key={t.key} onClick={() => setTab(t.key)} className={`flex items-center gap-3 w-full px-6 py-3.5 border-l-2 ${
                tab === t.key
                  ? "bg-slate-900 border-indigo-500 text-slate-100 font-bold"
                  : "border-transparent text-slate-500 font-medium hover:text-slate-300"
              } transition-all`}>
                <span className="text-base">{t.icon}</span>
                {t.label}
              </button>
            ))}
          </nav>

          <div className="px-0">
            <div className="bg-slate-900 border border-slate-700 rounded-lg p-3">
              <div className="text-xs text-indigo-500 font-bold tracking-widest mb-1">API STATUS</div>
              <div className="text-sm text-emerald-400">● localhost:8000</div>
            </div>
          </div>
        </aside>

        {/* Main content */}
        <main className="ml-56 flex-1 p-12 max-w-full overflow-auto bg-slate-950 min-h-screen">
          {tab === "customers" && <Customers />}
          {tab === "products" && <Products />}
          {tab === "orders" && <Orders />}
        </main>
      </div>
    </>
  );
}