import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, X, RefreshCw } from 'lucide-react';
import Dialog from './Dialog';

const Products = ({ apiBase, triggerToast }) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Form State
  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [price, setPrice] = useState('');
  const [quantity, setQuantity] = useState('');
  
  // Dialog Open/Close state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [deleteTargetId, setDeleteTargetId] = useState(null);

  // Validation States
  const [errors, setErrors] = useState({ name: '', sku: '', price: '', quantity: '' });
  const [touched, setTouched] = useState({ name: false, sku: false, price: false, quantity: false });

  const fetchProducts = async () => {
    try {
      const response = await fetch(`${apiBase}/products`);
      if (!response.ok) throw new Error('Could not fetch products');
      const data = await response.json();
      setProducts(data);
    } catch (err) {
      triggerToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleBlur = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    validateField(field);
  };

  const validateField = (field) => {
    let err = '';
    if (field === 'name') {
      if (!name.trim()) err = 'Product name is required';
      else if (name.trim().length < 2) err = 'Name must be at least 2 characters';
    } else if (field === 'sku') {
      if (!sku.trim()) err = 'SKU / Code is required';
      else if (sku.trim().length < 3) err = 'SKU must be at least 3 characters';
    } else if (field === 'price') {
      const p = parseFloat(price);
      if (!price) err = 'Price is required';
      else if (isNaN(p) || p <= 0) err = 'Price must be a positive number';
    } else if (field === 'quantity') {
      const q = parseInt(quantity);
      if (quantity === '') err = 'Stock quantity is required';
      else if (isNaN(q) || q < 0) err = 'Stock quantity cannot be negative';
    }

    setErrors((prev) => ({ ...prev, [field]: err }));
    return err;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setTouched({ name: true, sku: true, price: true, quantity: true });

    const nameErr = validateField('name');
    const skuErr = validateField('sku');
    const priceErr = validateField('price');
    const qtyErr = validateField('quantity');

    if (nameErr || skuErr || priceErr || qtyErr) {
      triggerToast('Please resolve validation errors in the form', 'error');
      return;
    }

    const payload = {
      name: name.trim(),
      sku: sku.trim().toUpperCase(),
      price: parseFloat(price),
      quantity: parseInt(quantity)
    };

    try {
      let response;
      if (editingId) {
        // PUT update
        response = await fetch(`${apiBase}/products/${editingId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
      } else {
        // POST create
        response = await fetch(`${apiBase}/products`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
      }

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.detail || 'An error occurred saving the product');
      }

      triggerToast(
        editingId ? 'Product updated successfully!' : 'Product added successfully!',
        'success'
      );
      
      resetForm();
      fetchProducts();
    } catch (err) {
      triggerToast(err.message, 'error');
    }
  };

  const handleEdit = (prod) => {
    setEditingId(prod.id);
    setName(prod.name);
    setSku(prod.sku);
    setPrice(prod.price.toString());
    setQuantity(prod.quantity.toString());
    setErrors({ name: '', sku: '', price: '', quantity: '' });
    setTouched({ name: false, sku: false, price: false, quantity: false });
    setIsFormOpen(true);
  };

  const confirmDelete = async () => {
    if (!deleteTargetId) return;
    
    try {
      const response = await fetch(`${apiBase}/products/${deleteTargetId}`, {
        method: 'DELETE'
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.detail || 'Failed to delete product');
      }
      triggerToast('Product deleted successfully!', 'success');
      fetchProducts();
      if (editingId === deleteTargetId) resetForm();
    } catch (err) {
      triggerToast(err.message, 'error');
    } finally {
      setDeleteTargetId(null);
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setSku('');
    setPrice('');
    setQuantity('');
    setErrors({ name: '', sku: '', price: '', quantity: '' });
    setTouched({ name: false, sku: false, price: false, quantity: false });
    setIsFormOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-textMain">Product Management</h1>
        </div>
        <button
          onClick={() => {
            resetForm();
            setIsFormOpen(true);
          }}
          className="bg-brand hover:bg-brandHover text-white font-bold py-2.5 px-5 rounded-custom transition-colors flex items-center justify-center gap-2 text-base self-start sm:self-auto shadow-sm"
        >
          <Plus size={18} />
          <span>Add New Product</span>
        </button>
      </div>

      {/* Main List */}
      <div className="bg-card border border-brand/10 py-5 px-0 sm:px-5 rounded-custom shadow-sm overflow-hidden w-full">
        <h2 className="text-lg font-bold text-textMain mb-4 pb-2 border-b border-brand/10 px-4 sm:px-0">Product Inventory</h2>
        {loading ? (
          <div className="flex flex-col items-center justify-center py-10">
            <div className="w-6 h-6 border-2 border-brand border-t-transparent rounded-full animate-spin"></div>
            <p className="mt-2 text-base text-textMain/70">Loading products...</p>
          </div>
        ) : products.length === 0 ? (
          <div className="py-12 text-center text-base text-textMain/60 font-medium">
            No products found. Add one above to get started.
          </div>
        ) : (
          <div className="overflow-x-auto border-y sm:border sm:rounded-custom border-brand/10">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-brand/10 text-textMain font-semibold border-b border-brand/20 text-sm">
                  <th className="p-3">Product Details</th>
                  <th className="p-3">SKU</th>
                  <th className="p-3">Price</th>
                  <th className="p-3">In Stock</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="text-base divide-y divide-brand/10 bg-white/40">
                {products.map((prod) => (
                  <tr key={prod.id} className="hover:bg-white/70 transition-colors">
                    <td className="p-3 font-semibold text-textMain">{prod.name}</td>
                    <td className="p-3">
                      <code className="bg-brand/10 px-2 py-0.5 rounded-custom text-sm font-medium text-textMain/90">
                        {prod.sku}
                      </code>
                    </td>
                    <td className="p-3 font-semibold">${prod.price.toFixed(2)}</td>
                    <td className="p-3 font-semibold">
                      <span
                        className={`inline-block px-2 py-0.5 rounded-custom text-sm font-bold border ${
                          prod.quantity === 0
                            ? 'bg-rose-500/10 border-rose-500/20 text-rose-700'
                            : prod.quantity <= 5
                            ? 'bg-amber-500/10 border-amber-500/20 text-amber-700'
                            : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-700'
                        }`}
                      >
                        {prod.quantity} units
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      <div className="flex gap-2 justify-end">
                        <button
                          onClick={() => handleEdit(prod)}
                          className="bg-white hover:bg-brand/10 text-textMain border border-brand/20 p-2 rounded-custom transition-all duration-150 inline-flex items-center justify-center"
                          title="Edit Product"
                        >
                          <Edit2 size={15} />
                        </button>
                        <button
                          onClick={() => setDeleteTargetId(prod.id)}
                          className="bg-rose-500/10 hover:bg-rose-500 text-rose-700 hover:text-white p-2 rounded-custom transition-all duration-150 inline-flex items-center justify-center border border-rose-500/20"
                          title="Delete Product"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add/Edit Product Modal Dialog */}
      <Dialog
        isOpen={isFormOpen}
        onClose={resetForm}
        title={editingId ? 'Edit Product Details' : 'Add New Product'}
      >
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <label className="text-sm font-semibold text-textMain/80 mb-1 block">Product Name</label>
            <input
              type="text"
              className={`w-full bg-white text-textMain border rounded-custom px-3 py-2 text-base focus:outline-none focus:ring-2 focus:ring-brand/30 transition-all ${
                touched.name && errors.name
                  ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/20'
                  : 'border-brand/20 focus:border-brand'
              }`}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (touched.name) setErrors((prev) => ({ ...prev, name: '' }));
              }}
              onBlur={() => handleBlur('name')}
              placeholder="e.g. Wireless Mouse"
              required
            />
            {touched.name && errors.name && (
              <p className="mt-1 text-sm font-semibold text-rose-600">{errors.name}</p>
            )}
          </div>
          
          <div>
            <label className="text-sm font-semibold text-textMain/80 mb-1 block">SKU / Code</label>
            <input
              type="text"
              className={`w-full bg-white text-textMain border rounded-custom px-3 py-2 text-base focus:outline-none focus:ring-2 focus:ring-brand/30 transition-all ${
                touched.sku && errors.sku
                  ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/20'
                  : 'border-brand/20 focus:border-brand'
              }`}
              value={sku}
              onChange={(e) => {
                setSku(e.target.value);
                if (touched.sku) setErrors((prev) => ({ ...prev, sku: '' }));
              }}
              onBlur={() => handleBlur('sku')}
              placeholder="e.g. MOUSE-WRLS-01"
              required
            />
            {touched.sku && errors.sku && (
              <p className="mt-1 text-sm font-semibold text-rose-600">{errors.sku}</p>
            )}
          </div>

          <div>
            <label className="text-sm font-semibold text-textMain/80 mb-1 block">Price ($)</label>
            <input
              type="number"
              step="0.01"
              className={`w-full bg-white text-textMain border rounded-custom px-3 py-2 text-base focus:outline-none focus:ring-2 focus:ring-brand/30 transition-all ${
                touched.price && errors.price
                  ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/20'
                  : 'border-brand/20 focus:border-brand'
              }`}
              value={price}
              onChange={(e) => {
                setPrice(e.target.value);
                if (touched.price) setErrors((prev) => ({ ...prev, price: '' }));
              }}
              onBlur={() => handleBlur('price')}
              placeholder="e.g. 29.99"
              required
            />
            {touched.price && errors.price && (
              <p className="mt-1 text-sm font-semibold text-rose-600">{errors.price}</p>
            )}
          </div>

          <div>
            <label className="text-sm font-semibold text-textMain/80 mb-1 block">Stock Quantity</label>
            <input
              type="number"
              step="1"
              className={`w-full bg-white text-textMain border rounded-custom px-3 py-2 text-base focus:outline-none focus:ring-2 focus:ring-brand/30 transition-all ${
                touched.quantity && errors.quantity
                  ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/20'
                  : 'border-brand/20 focus:border-brand'
              }`}
              value={quantity}
              onChange={(e) => {
                setQuantity(e.target.value);
                if (touched.quantity) setErrors((prev) => ({ ...prev, quantity: '' }));
              }}
              onBlur={() => handleBlur('quantity')}
              placeholder="e.g. 100"
              required
            />
            {touched.quantity && errors.quantity && (
              <p className="mt-1 text-sm font-semibold text-rose-600">{errors.quantity}</p>
            )}
          </div>

          <div className="flex gap-3 pt-4 border-t border-brand/10">
            <button
              type="submit"
              className="flex-grow bg-brand hover:bg-brandHover text-white font-bold py-2 px-4 rounded-custom transition-colors flex items-center justify-center gap-2 text-base shadow-sm"
            >
              {editingId ? <RefreshCw size={18} /> : <Plus size={18} />}
              <span>{editingId ? 'Update Product' : 'Add Product'}</span>
            </button>
            <button
              type="button"
              className="bg-white hover:bg-brand/10 text-textMain border border-brand/20 font-semibold py-2 px-4 rounded-custom transition-colors flex items-center justify-center gap-2 text-base"
              onClick={resetForm}
            >
              Cancel
            </button>
          </div>
        </form>
      </Dialog>

      {/* Confirm Deletion Dialog Modal */}
      <Dialog
        isOpen={!!deleteTargetId}
        onClose={() => setDeleteTargetId(null)}
        title="Confirm Product Deletion"
      >
        <div className="space-y-4">
          <p className="text-base text-textMain/80 font-medium">
            Are you sure you want to delete this product? This action cannot be undone.
          </p>
          <div className="flex gap-3 pt-4 border-t border-brand/10 justify-end">
            <button
              onClick={confirmDelete}
              className="bg-rose-600 hover:bg-rose-700 text-white font-bold py-2 px-4 rounded-custom text-sm shadow-sm transition-all duration-150"
            >
              Delete Product
            </button>
            <button
              type="button"
              onClick={() => setDeleteTargetId(null)}
              className="bg-white hover:bg-brand/10 text-textMain border border-brand/20 font-semibold py-2 px-4 rounded-custom text-sm transition-all duration-150"
            >
              Cancel
            </button>
          </div>
        </div>
      </Dialog>
    </div>
  );
};

export default Products;
