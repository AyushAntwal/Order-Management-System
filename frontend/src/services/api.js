const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000';

/**
 * Helper to make API requests with standardized error handling.
 */
async function request(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;
  
  const headers = {
    ...options.headers,
  };
  
  if (options.body && !(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  const response = await fetch(url, {
    ...options,
    headers,
  });

  let data;
  try {
    data = await response.json();
  } catch (e) {
    data = null;
  }

  if (!response.ok) {
    const errorMsg = data?.detail || `Request failed with status ${response.status}`;
    throw new Error(errorMsg);
  }

  return data;
}

export const apiService = {
  getDashboardStats: (lowStockThreshold = 5) => 
    request(`/dashboard/stats?low_stock_threshold=${lowStockThreshold}`),
    
  getProducts: () => 
    request('/products'),
    
  createProduct: (product) => 
    request('/products', {
      method: 'POST',
      body: JSON.stringify(product),
    }),
    
  updateProduct: (id, product) => 
    request(`/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(product),
    }),
    
  deleteProduct: (id) => 
    request(`/products/${id}`, {
      method: 'DELETE',
    }),
    
  getCustomers: () => 
    request('/customers'),
    
  createCustomer: (customer) => 
    request('/customers', {
      method: 'POST',
      body: JSON.stringify(customer),
    }),
    
  deleteCustomer: (id) => 
    request(`/customers/${id}`, {
      method: 'DELETE',
    }),
    
  getOrders: () => 
    request('/orders'),
    
  createOrder: (order) => 
    request('/orders', {
      method: 'POST',
      body: JSON.stringify(order),
    }),
    
  deleteOrder: (id) => 
    request(`/orders/${id}`, {
      method: 'DELETE',
    }),
};
