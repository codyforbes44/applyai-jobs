import { lazy } from 'react';

const AdminPage = lazy(() => import('@/components/admin/AdminPage'));

const Admin = () => {
  return <AdminPage />; 
};

export default Admin;
