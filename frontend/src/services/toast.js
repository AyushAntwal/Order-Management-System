const listeners = new Set();

export const toastService = {
  subscribe(callback) {
    listeners.add(callback);
    return () => {
      listeners.delete(callback);
    };
  },
  show(message, type = 'success') {
    listeners.forEach((callback) => callback(message, type));
  },
  success(message) {
    this.show(message, 'success');
  },
  error(message) {
    this.show(message, 'error');
  }
};
