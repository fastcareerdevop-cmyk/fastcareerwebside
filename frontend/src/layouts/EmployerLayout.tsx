import React from 'react';
import { Building, Users, FileText, Settings, Briefcase, BarChart2, Database, ClipboardList, Award } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import type { RootState } from '../store';
import { WorkspaceNavigation } from './WorkspaceNavigation';

interface EmployerLayoutProps {
  children: React.ReactNode;
}

export const EmployerLayout = ({ children }: EmployerLayoutProps) => {
  const { user } = useSelector((state: RootState) => state.auth);
  const location = useLocation();

  const isActive = (path: string) => {
    return location.pathname === path;
  };

  const getLinkClass = (path: string) => {
    return `flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-lg transition-colors ${
      isActive(path)
        ? 'bg-blue-50 text-primary'
        : 'text-gray-700 hover:bg-gray-50'
    }`;
  };

  return (
    <div className="fast-workspace min-h-screen flex flex-col pt-28 lg:flex-row">
      {/* Sidebar */}
      <aside className="fast-workspace-sidebar w-full lg:w-64 bg-white border-b lg:border-b-0 lg:border-r border-gray-200 shrink-0 h-auto lg:min-h-[calc(100vh-112px)]">
        <div className="p-4 lg:p-5">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 bg-primary/10 text-primary rounded-xl flex items-center justify-center">
              <Building size={24} />
            </div>
            <div>
              <h3 className="font-bold text-text truncate max-w-[150px]">
                {user?.companyName || user?.firstName || 'Company'}
              </h3>
              <p className="text-xs text-indigo-600 font-semibold">
                Company Account
              </p>
            </div>
          </div>

          <WorkspaceNavigation label="Employer workspace" key={location.pathname}>
            <Link to="/employer/dashboard" className={getLinkClass('/employer/dashboard')} aria-current={isActive('/employer/dashboard') ? 'page' : undefined}>
              <Users size={18} /> Candidate Profiles
            </Link>
          </WorkspaceNavigation>
        </div>
      </aside>

      {/* Main Content */}
      <div className="fast-workspace-main flex-1 p-4 sm:p-6 xl:p-8">
        {children}
      </div>
    </div>
  );
};
