import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Calendar, ShoppingBag, Eye, X } from 'lucide-react';
import Dialog from './Dialog';

const Orders = ({ apiBase, triggerToast }) => {
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Dialog State
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState(null);

  // Order Builder Form State
  const [customerId, setCustomerId] = useState('');
  const [selectedProductId, setSelectedProductId] = useState('');
  const [itemQuantity, setItemQuantity] = useState('1');
  const [orderItems, setOrderItems] = useState([]); // Array of { product_id, name, sku, quantity, price }

  // Details Modal/Accordion State
  const [selectedOrderDetails, setSelectedOrderDetails] = useState(null);

  // Form Validation Errors
  const [formErrors, setFormErrors] = useState({ customer: '', product: '', quantity: '', cart: '' });
  const [touched, setTouched] = useState({ customer: false, product: false, quantity: false });

  const fetchData = async () => {
    try {
      const [ordersRes, customersRes, productsRes] = await Promise.all([
        fetch(`${apiBase}/orders`),
        fetch(`${apiBase}/customers`),
        fetch(`${apiBase}/products`),
      ]);

      if (!ordersRes.ok || !customersRes.ok || !productsRes.ok) {
        throw new Error('Failed to synchronize data from server');
      }

      const [ordersData, customersData, productsData] = await Promise.all([
        ordersRes.json(),
        customersRes.json(),
        productsRes.json(),
      ]);

      setOrders(ordersData);
      setCustomers(customersData);
      setProducts(productsData);
    } catch (err) {
      triggerToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAddItem = (e) => {
    e.preventDefault();

    setTouched((prev) => ({ ...prev, product: true, quantity: true }));

    let hasError = false;
    let prodErr = '';
    let qtyErr = '';

    if (!selectedProductId) {
      prodErr = 'Please select a product';
      hasError = true;
    }

    const qty = parseInt(itemQuantity);
    if (!itemQuantity || isNaN(qty) || qty <= 0) {
      qtyErr = 'Quantity must be greater than zero';
      hasError = true;
    }

    if (hasError) {
      setFormErrors((prev) => ({ ...prev, product: prodErr, quantity: qtyErr }));
      return;
    }

    const product = products.find((p) => p.id === parseInt(selectedProductId));
    if (!product) {
      triggerToast('Product not found', 'error');
      return;
    }

    // Client-side stock check
    const existingInOrder = orderItems.find((item) => item.product_id === product.id);
    const currentQtyInOrder = existingInOrder ? existingInOrder.quantity : 0;
    const totalRequested = currentQtyInOrder + qty;

    if (totalRequested > product.quantity) {
      setFormErrors((prev) => ({
        ...prev,
        quantity: `Insufficient stock! Product has ${product.quantity} units available.`
      }));
      return;
    }

    if (existingInOrder) {
      // Update quantity
      setOrderItems(
        orderItems.map((item) =>
          item.product_id === product.id
            ? { ...item, quantity: item.quantity + qty }
            : item
        )
      );
    } else {
      // Add new item
      setOrderItems([
        ...orderItems,
        {
          product_id: product.id,
          name: product.name,
          sku: product.sku,
          quantity: qty,
          price: product.price,
        },
      ]);
    }

    // Reset selectors
    setSelectedProductId('');
    setItemQuantity('1');
    setFormErrors((prev) => ({ ...prev, product: '', quantity: '', cart: '' }));
    setTouched((prev) => ({ ...prev, product: false, quantity: false }));
  };

  const handleRemoveItem = (index) => {
    setOrderItems(orderItems.filter((_, i) => i !== index));
  };

  const handleSubmitOrder = async (e) => {
    e.preventDefault();

    setTouched((prev) => ({ ...prev, customer: true }));

    let hasError = false;
    let custErr = '';
    let cartErr = '';

    if (!customerId) {
      custErr = 'Please select a customer';
      hasError = true;
    }

    if (orderItems.length === 0) {
      cartErr = 'Please add at least one product to place an order';
      hasError = true;
    }

    if (hasError) {
      setFormErrors((prev) => ({ ...prev, customer: custErr, cart: cartErr }));
      return;
    }

    const payload = {
      customer_id: parseInt(customerId),
      items: orderItems.map((item) => ({
        product_id: item.product_id,
        quantity: item.quantity,
      })),
    };

    try {
      const response = await fetch(`${apiBase}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.detail || 'Failed to place order');
      }

      triggerToast('Order placed successfully!', 'success');
      
      resetBuilderState();
      
      // Reload all data (to sync new stock levels and orders)
      fetchData();
    } catch (err) {
      triggerToast(err.message, 'error');
    }
  };

  const confirmDeleteOrder = async () => {
    if (!deleteTargetId) return;

    try {
      const response = await fetch(`${apiBase}/orders/${deleteTargetId}`, {
        method: 'DELETE',
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.detail || 'Failed to delete order');
      }
      triggerToast('Order cancelled and inventory restored!', 'success');
      if (selectedOrderDetails?.id === deleteTargetId) {
        setSelectedOrderDetails(null);
      }
      fetchData();
    } catch (err) {
      triggerToast(err.message, 'error');
    } finally {
      setDeleteTargetId(null);
    }
  };

  const calculateRunningTotal = () => {
    return orderItems.reduce((acc, item) => acc + item.price * item.quantity, 0);
  };

  const resetBuilderState = () => {
    setCustomerId('');
    setOrderItems([]);
    setFormErrors({ customer: '', product: '', quantity: '', cart: '' });
    setTouched({ customer: false, product: false, quantity: false });
    setIsFormOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-textMain">Order Management</h1>
        </div>
        <button
          onClick={() => {
            resetBuilderState();
            setIsFormOpen(true);
          }}
          className="bg-brand hover:bg-brandHover text-white font-bold py-2.5 px-5 rounded-custom transition-colors flex items-center justify-center gap-2 text-base self-start sm:self-auto shadow-sm"
        >
          <Plus size={18} />
          <span>Create New Order</span>
        </button>
      </div>

      {/* Order History Panel */}
      <div className="bg-card border border-brand/10 py-5 px-0 sm:px-5 rounded-custom shadow-sm w-full">
        <h2 className="text-lg font-bold text-textMain mb-4 pb-2 border-b border-brand/10 px-4 sm:px-0">Order History</h2>
        {loading ? (
          <div className="flex flex-col items-center justify-center py-10">
            <div className="w-6 h-6 border-2 border-brand border-t-transparent rounded-full animate-spin"></div>
            <p className="mt-2 text-base text-textMain/70">Loading orders...</p>
          </div>
        ) : orders.length === 0 ? (
          <div className="py-12 text-center text-base text-textMain/60 font-medium">
            No orders have been placed yet.
          </div>
        ) : (
          <div className="overflow-x-auto border-y sm:border sm:rounded-custom border-brand/10">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-brand/10 text-textMain font-semibold border-b border-brand/20 text-sm">
                  <th className="p-3">Order ID</th>
                  <th className="p-3">Customer Name</th>
                  <th className="p-3">Placed Date</th>
                  <th className="p-3">Total Amount</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="text-base divide-y divide-brand/10 bg-white/40">
                {orders.map((ord) => (
                  <tr key={ord.id} className="hover:bg-white/70 transition-colors">
                    <td className="p-3 font-bold text-textMain"># {ord.id}</td>
                    <td className="p-3 text-textMain/80 font-medium">{ord.customer?.name || `Customer ID: ${ord.customer_id}`}</td>
                    <td className="p-3 text-sm text-textMain/70">
                      <span className="flex items-center gap-1.5">
                        <Calendar size={13} />
                        {new Date(ord.created_at).toLocaleDateString()}
                      </span>
                    </td>
                    <td className="p-3 font-bold text-emerald-700">
                      ${ord.total_amount.toFixed(2)}
                    </td>
                    <td className="p-3 text-right">
                      <div className="flex gap-2 justify-end">
                        <button
                          onClick={() => setSelectedOrderDetails(ord)}
                          className="bg-white hover:bg-brand/10 text-textMain border border-brand/20 p-2 rounded-custom transition-all duration-150 inline-flex items-center justify-center"
                          title="View Details"
                        >
                          <Eye size={15} />
                        </button>
                        <button
                          onClick={() => setDeleteTargetId(ord.id)}
                          className="bg-rose-500/10 hover:bg-rose-500 text-rose-700 hover:text-white p-2 rounded-custom transition-all duration-150 inline-flex items-center justify-center border border-rose-500/20"
                          title="Cancel Order"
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

      {/* Create Order Modal Dialog */}
      <Dialog
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        title="Create New Order"
      >
        <form onSubmit={handleSubmitOrder} className="space-y-4" noValidate>
          {/* Customer Dropdown */}
          <div>
            <label className="text-sm font-semibold text-textMain/80 mb-1 block">Customer</label>
            <select
              className={`w-full bg-white text-textMain border rounded-custom px-3 py-2 text-base focus:outline-none focus:ring-2 focus:ring-brand/30 transition-all ${
                touched.customer && formErrors.customer
                  ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/20'
                  : 'border-brand/20 focus:border-brand'
              }`}
              value={customerId}
              onChange={(e) => {
                setCustomerId(e.target.value);
                setFormErrors((prev) => ({ ...prev, customer: '' }));
              }}
              onBlur={() => setTouched((prev) => ({ ...prev, customer: true }))}
              required
            >
              <option value="">-- Select Customer --</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.email})
                </option>
              ))}
            </select>
            {touched.customer && formErrors.customer && (
              <p className="mt-1 text-sm font-semibold text-rose-600">{formErrors.customer}</p>
            )}
          </div>

          {/* Product & Quantity Selector */}
          <div className="border border-brand/15 rounded-custom p-4 space-y-4 bg-white/20">
            <h3 className="text-sm font-bold text-textMain">Add Items to Cart</h3>
            
            <div>
              <label className="text-sm font-semibold text-textMain/80 mb-1 block">Product</label>
              <select
                className={`w-full bg-white text-textMain border rounded-custom px-3 py-2 text-base focus:outline-none focus:ring-2 focus:ring-brand/30 transition-all ${
                  touched.product && formErrors.product
                    ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/20'
                    : 'border-brand/20 focus:border-brand'
                }`}
                value={selectedProductId}
                onChange={(e) => {
                  setSelectedProductId(e.target.value);
                  setFormErrors((prev) => ({ ...prev, product: '' }));
                }}
                onBlur={() => setTouched((prev) => ({ ...prev, product: true }))}
              >
                <option value="">-- Select Product --</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id} disabled={p.quantity <= 0}>
                    {p.name} - ${p.price.toFixed(2)} ({p.quantity} left) {p.quantity <= 0 ? '(OUT OF STOCK)' : ''}
                  </option>
                ))}
              </select>
              {touched.product && formErrors.product && (
                <p className="mt-1 text-sm font-semibold text-rose-600">{formErrors.product}</p>
              )}
            </div>

            <div>
              <label className="text-sm font-semibold text-textMain/80 mb-1 block">Quantity</label>
              <input
                type="number"
                min="1"
                className={`w-full bg-white text-textMain border rounded-custom px-3 py-2 text-base focus:outline-none focus:ring-2 focus:ring-brand/30 transition-all ${
                  touched.quantity && formErrors.quantity
                    ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/20'
                    : 'border-brand/20 focus:border-brand'
                }`}
                value={itemQuantity}
                onChange={(e) => {
                  setItemQuantity(e.target.value);
                  setFormErrors((prev) => ({ ...prev, quantity: '' }));
                }}
                onBlur={() => setTouched((prev) => ({ ...prev, quantity: true }))}
              />
              {touched.quantity && formErrors.quantity && (
                <p className="mt-1 text-sm font-semibold text-rose-600">{formErrors.quantity}</p>
              )}
            </div>

            <button
              type="button"
              onClick={handleAddItem}
              className="w-full bg-white hover:bg-brand/10 text-textMain border border-brand/20 font-semibold py-2 px-4 rounded-custom transition-all flex items-center justify-center gap-2 text-sm shadow-sm"
            >
              <Plus size={16} />
              <span>Add Item to Cart</span>
            </button>
          </div>

          {/* Current Order Summary */}
          {orderItems.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-sm font-bold text-textMain">Items in Order:</h3>
              <div className="divide-y divide-brand/10 bg-white/40 border border-brand/10 rounded-custom p-3 shadow-sm max-h-48 overflow-y-auto">
                {orderItems.map((item, idx) => (
                  <div key={idx} className="flex justify-between items-center py-2 first:pt-0 last:pb-0 gap-4">
                    <div className="min-w-0">
                      <div className="font-bold text-base text-textMain truncate">{item.name}</div>
                      <div className="text-sm text-textMain/60 font-semibold">
                        {item.quantity} &times; ${item.price.toFixed(2)}
                      </div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="font-bold text-base text-textMain">
                        ${(item.price * item.quantity).toFixed(2)}
                      </span>
                      <button
                        type="button"
                        className="text-rose-600 hover:bg-rose-500/10 p-1.5 rounded-custom transition-colors border border-transparent hover:border-rose-500/25"
                        onClick={() => handleRemoveItem(idx)}
                        title="Remove item"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex justify-between items-center font-bold text-base text-textMain border-t border-dashed border-brand/20 pt-2.5 mt-2">
                <span>Estimated Total:</span>
                <span>${calculateRunningTotal().toFixed(2)}</span>
              </div>
            </div>
          )}

          {formErrors.cart && (
            <p className="text-sm font-semibold text-rose-600">{formErrors.cart}</p>
          )}

          <div className="flex gap-3 pt-4 border-t border-brand/10">
            <button
              type="submit"
              className="flex-grow bg-brand hover:bg-brandHover text-white font-bold py-2 px-4 rounded-custom transition-colors flex items-center justify-center gap-2 text-base shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={orderItems.length === 0}
            >
              <ShoppingBag size={18} />
              <span>Place Order</span>
            </button>
            <button
              type="button"
              className="bg-white hover:bg-brand/10 text-textMain border border-brand/20 font-semibold py-2 px-4 rounded-custom transition-colors flex items-center justify-center gap-2 text-base"
              onClick={resetBuilderState}
            >
              Cancel
            </button>
          </div>
        </form>
      </Dialog>

      {/* Inline Order Detail View in modal */}
      <Dialog
        isOpen={!!selectedOrderDetails}
        onClose={() => setSelectedOrderDetails(null)}
        title={selectedOrderDetails ? `Order Receipt Details: #${selectedOrderDetails.id}` : ''}
      >
        {selectedOrderDetails && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-textMain/80 bg-white/30 p-3 rounded-custom border border-brand/5">
              <div>
                <span className="font-semibold text-textMain/65 block">Customer:</span>
                <span className="font-bold text-textMain">{selectedOrderDetails.customer?.name} ({selectedOrderDetails.customer?.email})</span>
              </div>
              <div>
                <span className="font-semibold text-textMain/65 block">Date Placed:</span>
                <span className="font-bold text-textMain">{new Date(selectedOrderDetails.created_at).toLocaleString()}</span>
              </div>
            </div>

            <div className="overflow-x-auto rounded-custom border border-brand/10">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-brand/10 text-textMain font-semibold border-b border-brand/20 text-sm">
                    <th className="p-3">Product</th>
                    <th className="p-3">SKU</th>
                    <th className="p-3">Unit Price</th>
                    <th className="p-3">Qty</th>
                    <th className="p-3">Subtotal</th>
                  </tr>
                </thead>
                <tbody className="text-base divide-y divide-brand/10 bg-white/40">
                  {selectedOrderDetails.items.map((item) => (
                    <tr key={item.id} className="hover:bg-white/60 transition-colors">
                      <td className="p-3 font-semibold text-textMain">{item.product?.name || `Product ID: ${item.product_id}`}</td>
                      <td className="p-3">
                        <code className="bg-brand/10 px-2 py-0.5 rounded-custom text-sm font-medium">
                          {item.product?.sku || 'N/A'}
                        </code>
                      </td>
                      <td className="p-3 font-medium">${item.unit_price.toFixed(2)}</td>
                      <td className="p-3 font-bold text-textMain/90">{item.quantity}</td>
                      <td className="p-3 font-bold text-textMain">
                        ${(item.unit_price * item.quantity).toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex justify-between items-center border-t border-brand/15 pt-3">
              <span className="text-textMain/80 font-bold text-base">Total Calculated Amount:</span>
              <span className="text-xl font-extrabold text-emerald-700">
                ${selectedOrderDetails.total_amount.toFixed(2)}
              </span>
            </div>
            
            <div className="flex justify-end pt-2 border-t border-brand/10">
              <button
                onClick={() => setSelectedOrderDetails(null)}
                className="bg-brand hover:bg-brandHover text-white font-semibold py-2 px-4 rounded-custom text-sm shadow-sm transition-colors"
              >
                Close Receipt
              </button>
            </div>
          </div>
        )}
      </Dialog>

      {/* Confirm Deletion Dialog Modal */}
      <Dialog
        isOpen={!!deleteTargetId}
        onClose={() => setDeleteTargetId(null)}
        title="Confirm Order Cancellation"
      >
        <div className="space-y-4">
          <p className="text-base text-textMain/80 font-medium">
            Are you sure you want to cancel and delete this order? This action will restore the product stock levels and cannot be undone.
          </p>
          <div className="flex gap-3 pt-4 border-t border-brand/10 justify-end">
            <button
              onClick={confirmDeleteOrder}
              className="bg-rose-600 hover:bg-rose-700 text-white font-bold py-2 px-4 rounded-custom text-sm shadow-sm transition-all duration-150"
            >
              Cancel Order
            </button>
            <button
              type="button"
              onClick={() => setDeleteTargetId(null)}
              className="bg-white hover:bg-brand/10 text-textMain border border-brand/20 font-semibold py-2 px-4 rounded-custom text-sm transition-all duration-150"
            >
              Close
            </button>
          </div>
        </div>
      </Dialog>
    </div>
  );
};

export default Orders;
