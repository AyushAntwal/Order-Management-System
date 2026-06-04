import React, { useState, useEffect } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import Dialog from './Dialog';

const EMAIL_REGEX = /^[\w\.-]+@[\w\.-]+\.\w+$/;
const PHONE_REGEX = /^[+]?[0-9\s\-()]{7,15}$/;

const Customers = ({ apiBase, triggerToast }) => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form State
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');

  // Dialog State
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState(null);

  // Validation States
  const [errors, setErrors] = useState({ name: '', email: '', phone: '' });
  const [touched, setTouched] = useState({ name: false, email: false, phone: false });

  const fetchCustomers = async () => {
    try {
      const response = await fetch(`${apiBase}/customers`);
      if (!response.ok) throw new Error('Failed to fetch customers list');
      const data = await response.json();
      setCustomers(data);
    } catch (err) {
      triggerToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const handleBlur = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    validateField(field);
  };

  const validateField = (field) => {
    let err = '';
    if (field === 'name') {
      if (!name.trim()) err = 'Full name is required';
      else if (name.trim().length < 2) err = 'Name must be at least 2 characters';
    } else if (field === 'email') {
      if (!email.trim()) err = 'Email address is required';
      else if (!EMAIL_REGEX.test(email.trim())) err = 'Please enter a valid email address';
    } else if (field === 'phone') {
      if (!phone.trim()) err = 'Phone number is required';
      else if (!PHONE_REGEX.test(phone.trim())) err = 'Enter a valid phone number (e.g. +1 555-0199)';
    }

    setErrors((prev) => ({ ...prev, [field]: err }));
    return err;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setTouched({ name: true, email: true, phone: true });

    const nameErr = validateField('name');
    const emailErr = validateField('email');
    const phoneErr = validateField('phone');

    if (nameErr || emailErr || phoneErr) {
      triggerToast('Please resolve validation errors in the form', 'error');
      return;
    }

    const payload = {
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
    };

    try {
      const response = await fetch(`${apiBase}/customers`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.detail || 'An error occurred while creating the customer');
      }

      triggerToast('Customer added successfully!', 'success');
      resetForm();
      fetchCustomers();
    } catch (err) {
      triggerToast(err.message, 'error');
    }
  };

  const confirmDelete = async () => {
    if (!deleteTargetId) return;

    try {
      const response = await fetch(`${apiBase}/customers/${deleteTargetId}`, {
        method: 'DELETE',
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.detail || 'Failed to delete customer');
      }
      triggerToast('Customer and their associated orders deleted!', 'success');
      fetchCustomers();
    } catch (err) {
      triggerToast(err.message, 'error');
    } finally {
      setDeleteTargetId(null);
    }
  };

  const resetForm = () => {
    setName('');
    setEmail('');
    setPhone('');
    setErrors({ name: '', email: '', phone: '' });
    setTouched({ name: false, email: false, phone: false });
    setIsFormOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-textMain">Customer Management</h1>
        </div>
        <button
          onClick={() => {
            resetForm();
            setIsFormOpen(true);
          }}
          className="bg-brand hover:bg-brandHover text-white font-bold py-2.5 px-5 rounded-custom transition-colors flex items-center justify-center gap-2 text-base self-start sm:self-auto shadow-sm"
        >
          <Plus size={18} />
          <span>Add Customer</span>
        </button>
      </div>

      {/* Main List */}
      <div className="bg-card border border-brand/10 py-5 px-0 sm:px-5 rounded-custom shadow-sm w-full">
        <h2 className="text-lg font-bold text-textMain mb-4 pb-2 border-b border-brand/10 px-4 sm:px-0">Customer Directory</h2>
        {loading ? (
          <div className="flex flex-col items-center justify-center py-10">
            <div className="w-6 h-6 border-2 border-brand border-t-transparent rounded-full animate-spin"></div>
            <p className="mt-2 text-base text-textMain/70">Loading customers...</p>
          </div>
        ) : customers.length === 0 ? (
          <div className="py-12 text-center text-base text-textMain/60 font-medium">
            No customers found. Add a customer above to start ordering.
          </div>
        ) : (
          <div className="overflow-x-auto border-y sm:border sm:rounded-custom border-brand/10">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-brand/10 text-textMain font-semibold border-b border-brand/20 text-sm">
                  <th className="p-3">Customer Name</th>
                  <th className="p-3">Email Address</th>
                  <th className="p-3">Phone</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="text-base divide-y divide-brand/10 bg-white/40">
                {customers.map((cust) => (
                  <tr key={cust.id} className="hover:bg-white/70 transition-colors">
                    <td className="p-3 font-semibold text-textMain">{cust.name}</td>
                    <td className="p-3 font-medium text-textMain/80">{cust.email}</td>
                    <td className="p-3 text-textMain/80">{cust.phone}</td>
                    <td className="p-3 text-right">
                      <button
                        onClick={() => setDeleteTargetId(cust.id)}
                        className="bg-rose-500/10 hover:bg-rose-500 text-rose-700 hover:text-white p-2 rounded-custom transition-all duration-150 inline-flex items-center justify-center border border-rose-500/20"
                        title="Delete Customer"
                      >
                        <Trash2 size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Customer Modal Dialog */}
      <Dialog
        isOpen={isFormOpen}
        onClose={resetForm}
        title="Add New Customer"
      >
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <label className="text-sm font-semibold text-textMain/80 mb-1 block">Full Name</label>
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
              placeholder="e.g. John Doe"
              required
            />
            {touched.name && errors.name && (
              <p className="mt-1 text-sm font-semibold text-rose-600">{errors.name}</p>
            )}
          </div>

          <div>
            <label className="text-sm font-semibold text-textMain/80 mb-1 block">Email Address</label>
            <input
              type="email"
              className={`w-full bg-white text-textMain border rounded-custom px-3 py-2 text-base focus:outline-none focus:ring-2 focus:ring-brand/30 transition-all ${
                touched.email && errors.email
                  ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/20'
                  : 'border-brand/20 focus:border-brand'
              }`}
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (touched.email) setErrors((prev) => ({ ...prev, email: '' }));
              }}
              onBlur={() => handleBlur('email')}
              placeholder="e.g. john@example.com"
              required
            />
            {touched.email && errors.email && (
              <p className="mt-1 text-sm font-semibold text-rose-600">{errors.email}</p>
            )}
          </div>

          <div>
            <label className="text-sm font-semibold text-textMain/80 mb-1 block">Phone Number</label>
            <input
              type="tel"
              className={`w-full bg-white text-textMain border rounded-custom px-3 py-2 text-base focus:outline-none focus:ring-2 focus:ring-brand/30 transition-all ${
                touched.phone && errors.phone
                  ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/20'
                  : 'border-brand/20 focus:border-brand'
              }`}
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value);
                if (touched.phone) setErrors((prev) => ({ ...prev, phone: '' }));
              }}
              onBlur={() => handleBlur('phone')}
              placeholder="e.g. +1 555-0199"
              required
            />
            {touched.phone && errors.phone && (
              <p className="mt-1 text-sm font-semibold text-rose-600">{errors.phone}</p>
            )}
          </div>

          <div className="flex gap-3 pt-4 border-t border-brand/10">
            <button
              type="submit"
              className="flex-grow bg-brand hover:bg-brandHover text-white font-bold py-2 px-4 rounded-custom transition-colors flex items-center justify-center gap-2 text-base shadow-sm"
            >
              <Plus size={18} />
              <span>Add Customer</span>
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
        title="Confirm Customer Deletion"
      >
        <div className="space-y-4">
          <p className="text-base text-textMain/80 font-medium">
            Are you sure you want to delete this customer? This action will also cancel/delete all of their associated orders and cannot be undone.
          </p>
          <div className="flex gap-3 pt-4 border-t border-brand/10 justify-end">
            <button
              onClick={confirmDelete}
              className="bg-rose-600 hover:bg-rose-700 text-white font-bold py-2 px-4 rounded-custom text-sm shadow-sm transition-all duration-150"
            >
              Delete Customer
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

export default Customers;
