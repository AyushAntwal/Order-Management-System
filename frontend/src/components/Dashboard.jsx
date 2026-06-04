import React, { useEffect, useState } from 'react';
import { Package, Users, ShoppingCart, AlertTriangle, CheckCircle, Eye } from 'lucide-react';
import Dialog from './Dialog';

const Dashboard = ({ apiBase, triggerToast }) => {
  const [stats, setStats] = useState({
    total_products: 0,
    total_customers: 0,
    total_orders: 0,
    low_stock_products: [],
  });
  const [loading, setLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState(null);

  const fetchStats = async () => {
    try {
      const response = await fetch(`${apiBase}/dashboard/stats?low_stock_threshold=5`);
      if (!response.ok) {
        throw new Error('Failed to load dashboard metrics');
      }
      const data = await response.json();
      setStats(data);
    } catch (err) {
      triggerToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <div className="w-8 h-8 border-4 border-brand border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-4 text-base font-semibold text-textMain/80">Loading Dashboard...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-textMain">Dashboard Overview</h1>
        </div>
      </div>

      {/* Stats Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Products Stat Card */}
        <div className="bg-card border border-brand/10 p-5 rounded-custom shadow-sm flex items-center gap-4 hover:border-brand/35 transition-all duration-200">
          <div className="bg-brand/15 text-brand p-3.5 rounded-custom flex items-center justify-center">
            <Package size={24} />
          </div>
          <div>
            <div className="text-xl font-extrabold text-textMain">{stats.total_products}</div>
            <div className="text-sm font-semibold tracking-wider text-textMain/60 uppercase">Total Products</div>
          </div>
        </div>

        {/* Customers Stat Card */}
        <div className="bg-card border border-brand/10 p-5 rounded-custom shadow-sm flex items-center gap-4 hover:border-brand/35 transition-all duration-200">
          <div className="bg-brand/15 text-brand p-3.5 rounded-custom flex items-center justify-center">
            <Users size={24} />
          </div>
          <div>
            <div className="text-xl font-extrabold text-textMain">{stats.total_customers}</div>
            <div className="text-sm font-semibold tracking-wider text-textMain/60 uppercase">Total Customers</div>
          </div>
        </div>

        {/* Orders Stat Card */}
        <div className="bg-card border border-brand/10 p-5 rounded-custom shadow-sm flex items-center gap-4 hover:border-brand/35 transition-all duration-200">
          <div className="bg-brand/15 text-brand p-3.5 rounded-custom flex items-center justify-center">
            <ShoppingCart size={24} />
          </div>
          <div>
            <div className="text-xl font-extrabold text-textMain">{stats.total_orders}</div>
            <div className="text-sm font-semibold tracking-wider text-textMain/60 uppercase">Total Orders</div>
          </div>
        </div>
      </div>

      {/* Low Stock Alerts Section */}
      <div className="bg-card border border-brand/10 py-5 px-0 sm:px-6 rounded-custom shadow-sm space-y-4">
        <div className="flex items-center gap-2 border-b border-brand/10 pb-4 px-4 sm:px-0">
          <AlertTriangle size={22} className="text-amber-600" />
          <h2 className="text-lg font-bold text-textMain">Low Stock Alert (&le; 5 units)</h2>
        </div>

        {stats.low_stock_products.length === 0 ? (
          <div className="flex items-center gap-3 p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-custom text-emerald-800 mx-4 sm:mx-0">
            <CheckCircle size={20} className="text-emerald-700 shrink-0" />
            <span className="text-base font-semibold">Excellent! All inventory levels are healthy.</span>
          </div>
        ) : (
          <div className="overflow-x-auto border-y sm:border sm:rounded-custom border-brand/10">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-brand/10 text-textMain font-semibold border-b border-brand/20 text-sm">
                  <th className="p-3">Product Name</th>
                  <th className="p-3">SKU</th>
                  <th className="p-3">Price</th>
                  <th className="p-3">Quantity Left</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="text-base divide-y divide-brand/10 bg-white/40">
                {stats.low_stock_products.map((prod) => (
                  <tr
                    key={prod.id}
                    onClick={() => setSelectedProduct(prod)}
                    className="hover:bg-white/70 transition-colors cursor-pointer"
                    title="Click row to view details"
                  >
                    <td className="p-3 font-semibold text-textMain">{prod.name}</td>
                    <td className="p-3">
                      <code className="bg-brand/10 px-2 py-0.5 rounded-custom text-sm font-medium">
                        {prod.sku}
                      </code>
                    </td>
                    <td className="p-3 font-medium">${prod.price.toFixed(2)}</td>
                    <td className={`p-3 font-bold ${prod.quantity === 0 ? 'text-rose-600' : 'text-amber-600'}`}>
                      {prod.quantity} units
                    </td>
                    <td className="p-3 text-right">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedProduct(prod);
                        }}
                        className="bg-white hover:bg-brand/10 text-textMain border border-brand/20 p-2 rounded-custom transition-all duration-150 inline-flex items-center justify-center"
                        title="View Product Details"
                      >
                        <Eye size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Low Stock Product Details Dialog */}
      <Dialog
        isOpen={!!selectedProduct}
        onClose={() => setSelectedProduct(null)}
        title="Low Stock Product Details"
      >
        {selectedProduct && (
          <div className="space-y-4">
            <div className="border-b border-brand/10 pb-3">
              <h4 className="text-base font-bold text-textMain">{selectedProduct.name}</h4>
              <p className="text-sm text-textMain/60 mt-1">
                SKU: <code className="bg-brand/10 px-1.5 py-0.5 rounded text-xs">{selectedProduct.sku}</code>
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4 text-base">
              <div>
                <span className="text-textMain/60 text-sm font-semibold block">Price</span>
                <span className="font-bold text-textMain">${selectedProduct.price.toFixed(2)}</span>
              </div>
              <div>
                <span className="text-textMain/60 text-sm font-semibold block">Stock Left</span>
                <span className={`font-bold ${selectedProduct.quantity === 0 ? 'text-rose-600' : 'text-amber-600'}`}>
                  {selectedProduct.quantity} units
                </span>
              </div>
            </div>
            <div className="bg-white/40 p-3.5 border border-brand/10 rounded-custom space-y-2">
              <span className="text-sm font-semibold text-textMain/75 block">Status Summary</span>
              <p className="text-sm text-textMain/80 leading-relaxed">
                {selectedProduct.quantity === 0 
                  ? 'This product is currently completely out of stock. Customers will not be able to order this item until inventory is replenished.'
                  : `This product is running low on stock (${selectedProduct.quantity} units remaining). Consider replenishing inventory soon to prevent order delays.`
                }
              </p>
            </div>
            <div className="flex justify-end pt-2">
              <button
                onClick={() => setSelectedProduct(null)}
                className="bg-brand hover:bg-brandHover text-white font-semibold py-2 px-4 rounded-custom text-sm shadow-sm transition-colors"
              >
                Close View
              </button>
            </div>
          </div>
        )}
      </Dialog>
    </div>
  );
};

export default Dashboard;
