import React from 'react';
import { Building, Users, FileText, Settings, Briefcase, BarChart2, Database, ClipboardList, Award, Shield, Search, UserCheck, GraduationCap } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import type { RootState } from '../store';
import { WorkspaceNavigation } from './WorkspaceNavigation';

interface AdminLayoutProps {
  children: React.ReactNode;
}

export const AdminLayout = ({ children }: AdminLayoutProps) => {
  const { user } = useSelector((state: RootState) => state.auth);
  const location = useLocation();

  const userEmail = (user?.email || '').toLowerCase().trim();
  const adminEmails = [
    'admin@fastcareers.in',
    'divyayadav141203@gmail.com',
    'divyanshyadav10270@gmail.com',
    'admin@coachingfast.in',
    'admin@fastcareer.in'
  ];

  const isAdmin = user?.role === 'admin' || adminEmails.includes(userEmail) || (!user?.role && userEmail.includes('admin'));
  const isEmployee = user?.role === 'employee' && !adminEmails.includes(userEmail);

  const isActive = (path: string) => {
    return location.pathname === path;
  };

  const getLinkClass = (path: string) => {
    return `flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-lg transition-colors ${
      isActive(path)
        ? 'bg-indigo-50 text-indigo-700'
        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
    }`;
  };

  return (
    <div className="fast-workspace min-h-screen flex flex-col pt-28 lg:flex-row">
      {/* Sidebar */}
      <aside className="fast-workspace-sidebar w-full lg:w-64 bg-white border-b lg:border-b-0 lg:border-r border-slate-200 shrink-0 h-auto lg:min-h-[calc(100vh-112px)] shadow-sm z-10">
        <div className="p-4 lg:p-5">
          <div className="flex items-center gap-4 mb-4 bg-slate-50 p-3 rounded-xl border border-slate-100">
            <div className="w-10 h-10 bg-indigo-100 text-indigo-600 rounded-lg flex items-center justify-center shrink-0">
              <Shield size={20} />
            </div>
            <div className="overflow-hidden">
              <h3 className="font-bold text-slate-900 truncate">
                {user?.firstName ? `${user.firstName} (${isAdmin ? 'Admin' : 'Employee'})` : (isAdmin ? 'FAST Admin' : 'Employee')}
              </h3>
              <p className="text-xs text-indigo-600 font-medium">{isAdmin ? 'Administrator' : 'Internal Staff'}</p>
            </div>
          </div>

          <WorkspaceNavigation label="Admin workspace" key={location.pathname}>
            <Link to="/admin/dashboard" className={getLinkClass('/admin/dashboard')} aria-current={isActive('/admin/dashboard') ? 'page' : undefined}>
              <Users size={18} /> Candidates Database
            </Link>
            <Link to="/admin/industrial-training" className={getLinkClass('/admin/industrial-training')} aria-current={isActive('/admin/industrial-training') ? 'page' : undefined}>
              <GraduationCap size={18} className="text-amber-500" /> Industrial Training Form
            </Link>
            <Link to="/admin/applications" className={getLinkClass('/admin/applications')} aria-current={isActive('/admin/applications') ? 'page' : undefined}>
              <ClipboardList size={18} className="text-blue-600" /> Job Applications (Applied Candidates)
            </Link>
            <Link to="/admin/candidates" className={getLinkClass('/admin/candidates')} aria-current={isActive('/admin/candidates') ? 'page' : undefined}>
              <Search size={18} className="text-indigo-600" /> Search Candidates (Excel & ZIP)
            </Link>
            <Link to="/admin/test-results" className={getLinkClass('/admin/test-results')} aria-current={isActive('/admin/test-results') ? 'page' : undefined}>
              <Award size={18} className="text-amber-500" /> Assessment Results
            </Link>

            {/* Admin ONLY pages */}
            {isAdmin && (
              <>
                <Link to="/admin/add-company" className={getLinkClass('/admin/add-company')} aria-current={isActive('/admin/add-company') ? 'page' : undefined}>
                  <Building size={18} /> Manage Companies
                </Link>
                <Link to="/admin/add-employee" className={getLinkClass('/admin/add-employee')} aria-current={isActive('/admin/add-employee') ? 'page' : undefined}>
                  <UserCheck size={18} className="text-blue-600 font-bold" /> Manage Employees
                </Link>
              </>
            )}

            <Link to="/admin/jobs" className={getLinkClass('/admin/jobs')} aria-current={isActive('/admin/jobs') ? 'page' : undefined}>
              <Briefcase size={18} /> Manage Jobs
            </Link>
            <Link to="/admin/platform-data" className={getLinkClass('/admin/platform-data')} aria-current={isActive('/admin/platform-data') ? 'page' : undefined}>
              <Database size={18} /> Candidate Submissions
            </Link>
            <Link to="/admin/billing" className={getLinkClass('/admin/billing')} aria-current={isActive('/admin/billing') ? 'page' : undefined}>
              <FileText size={18} /> Billing & Plans
            </Link>
          </WorkspaceNavigation>
        </div>
      </aside>

      {/* Main Content */}
      <div className="fast-workspace-main flex-1 p-4 sm:p-6 xl:p-8 overflow-x-hidden">
        {children}
      </div>
    </div>
  );
};
