import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Navigate, Outlet } from 'react-router-dom';
import api from '../services/api';
import type { UserResponse } from '../services/authService';
import type { AppDispatch, RootState } from '../store';
import { logout, syncSessionRole } from '../store/authSlice';

const accountRoutes = {
  candidate: '/candidate/dashboard',
  employer: '/employer/dashboard',
};

export const AdminRoute = () => {
  const { user } = useSelector((state: RootState) => state.auth);
  const token = user?.token;
  const userId = user?.id || user?._id;
  const dispatch = useDispatch<AppDispatch>();
  const [verified, setVerified] = useState<{ token: string; role: UserResponse['role'] }>();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!token) return;
    const controller = new AbortController();
    setFailed(false);
    api.get<Pick<UserResponse, '_id' | 'id' | 'role'>>('/users/session-access', { signal: controller.signal })
      .then(({ data }) => {
        if (controller.signal.aborted) return;
        if (userId !== (data.id || data._id)) {
          void dispatch(logout());
          return;
        }
        const { role } = data;
        if (!['candidate', 'employer', 'admin', 'employee'].includes(role)) {
          setFailed(true);
          return;
        }
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
          const session = JSON.parse(storedUser) as UserResponse;
          if (session.token === token) {
            localStorage.setItem('user', JSON.stringify({ ...session, role }));
          }
        }
        dispatch(syncSessionRole(role));
        setVerified({ token, role });
      })
      .catch(() => { if (!controller.signal.aborted) setFailed(true); });
    return () => controller.abort();
  }, [dispatch, token, userId]);

  if (!token) return <Navigate to="/login" replace />;
  if (verified?.token === token) {
    if (verified.role === 'admin' || verified.role === 'employee') return <Outlet />;
    return <Navigate to={accountRoutes[verified.role]} replace />;
  }

  return (
    <p role="status" className="mx-auto px-4 pb-12 pt-36 text-sm text-slate-700">
      {failed ? 'Admin access could not be verified. Refresh the page to try again.' : 'Checking account access…'}
    </p>
  );
};
