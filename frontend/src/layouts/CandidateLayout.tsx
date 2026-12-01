import React from 'react';
import { User, FileText, Bookmark, Settings, Bell, Briefcase, Download, Printer, MessageSquare, Share2, Building, RefreshCw, Clock, Zap } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import type { RootState } from '../store';
import { WorkspaceNavigation } from './WorkspaceNavigation';

interface CandidateLayoutProps {
  children: React.ReactNode;
}

export const CandidateLayout = ({ children }: CandidateLayoutProps) => {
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
      <aside className="fast-workspace-sidebar w-full lg:w-72 bg-white border-b lg:border-b-0 lg:border-r border-gray-200 shrink-0 h-auto lg:min-h-[calc(100vh-112px)] overflow-y-auto">
        <div className="p-4 lg:p-5">
          <div className="flex items-center gap-4 mb-4 pb-6 border-b border-gray-100">
            <div className="w-12 h-12 bg-primary/10 text-primary rounded-full flex items-center justify-center text-xl font-bold uppercase">
              {user?.firstName?.[0]}{user?.lastName?.[0]}
            </div>
            <div>
              <h3 className="font-bold text-text truncate max-w-[160px]">{user?.firstName} {user?.lastName}</h3>
              <p className="text-xs text-gray-500 capitalize">{user?.role || 'Candidate'}</p>
            </div>
          </div>

          <WorkspaceNavigation label="Candidate workspace" key={location.pathname}>
            <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 mt-4 px-4">Profile & Jobs</div>
            <Link to="/candidate/openings" className={getLinkClass('/candidate/openings')} aria-current={isActive('/candidate/openings') ? 'page' : undefined}>
              <Briefcase size={18} /> Current Openings
            </Link>
            <Link to="/candidate/fast-selection" className={getLinkClass('/candidate/fast-selection')} aria-current={isActive('/candidate/fast-selection') ? 'page' : undefined}>
              <Zap size={18} className="text-amber-500 fill-amber-400" /> Take Fast Assessment Form
            </Link>
            <Link to="/candidate/dashboard" className={getLinkClass('/candidate/dashboard')} aria-current={isActive('/candidate/dashboard') ? 'page' : undefined}>
              <User size={18} /> Update Profile
            </Link>
            <Link to="/candidate/job-fair" className={getLinkClass('/candidate/job-fair')} aria-current={isActive('/candidate/job-fair') ? 'page' : undefined}>
              <Building size={18} /> Job Fair Available
            </Link>
            
            <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 mt-6 px-4">Resume & Downloads</div>
            <Link to="/candidate/resume-downloads" className={getLinkClass('/candidate/resume-downloads')} aria-current={isActive('/candidate/resume-downloads') ? 'page' : undefined}>
              <Download size={18} /> Resume Downloads
            </Link>
            <Link to="/candidate/resume-print" className={getLinkClass('/candidate/resume-print')} aria-current={isActive('/candidate/resume-print') ? 'page' : undefined}>
              <Printer size={18} /> Resume Print (Site)
            </Link>
            <Link to="/candidate/imp-downloads" className={getLinkClass('/candidate/imp-downloads')} aria-current={isActive('/candidate/imp-downloads') ? 'page' : undefined}>
              <FileText size={18} /> IMP Downloads
            </Link>
            
            <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 mt-6 px-4">Community & Feedback</div>
            <Link to="/candidate/feedback" className={getLinkClass('/candidate/feedback')} aria-current={isActive('/candidate/feedback') ? 'page' : undefined}>
              <MessageSquare size={18} /> Feel it Say it
            </Link>
            <Link to="/candidate/refer" className={getLinkClass('/candidate/refer')} aria-current={isActive('/candidate/refer') ? 'page' : undefined}>
              <Share2 size={18} /> Refer to a Friend
            </Link>
            <Link to="/candidate/companies" className={getLinkClass('/candidate/companies')} aria-current={isActive('/candidate/companies') ? 'page' : undefined}>
              <Building size={18} /> Companies Registered
            </Link>

            <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 mt-6 px-4">Career Actions</div>
            <Link to="/candidate/change-job" className={getLinkClass('/candidate/change-job')} aria-current={isActive('/candidate/change-job') ? 'page' : undefined}>
              <RefreshCw size={18} /> Want to Change a Job?
            </Link>
            <Link to="/candidate/share-job" className={getLinkClass('/candidate/share-job')} aria-current={isActive('/candidate/share-job') ? 'page' : undefined}>
              <Share2 size={18} /> Share Job Opportunities
            </Link>
            <Link to="/candidate/placements" className={getLinkClass('/candidate/placements')} aria-current={isActive('/candidate/placements') ? 'page' : undefined}>
              <Clock size={18} /> Placement History
            </Link>
          </WorkspaceNavigation>
        </div>
      </aside>

      {/* Main Content */}
      <div className="fast-workspace-main flex-1 p-4 sm:p-6 xl:p-8 overflow-y-auto">
        {children}
      </div>
    </div>
  );
};
