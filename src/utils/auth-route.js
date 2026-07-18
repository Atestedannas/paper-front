export const resolveLoginPath = (path = '') => path.startsWith('/admin') ? '/admin/login' : '/login'
