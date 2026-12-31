import type { ChangeEvent } from 'react';

interface Step1PersonalProps {
  resumeUrl: string;
  uploading: boolean;
  onResumeChange: (e: ChangeEvent<HTMLInputElement>) => void;
  onViewResume: () => void;
  onViewProfile: () => void;
  onUpdateProfile: () => void;
}

const viewButton = 'text-blue-600 hover:text-blue-800 font-semibold text-xs cursor-pointer bg-white px-4 py-2 rounded-full border border-blue-200 hover:bg-blue-50/50 transition-colors';
const updateButton = 'bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs cursor-pointer px-4 py-2 rounded-full transition-colors';

export const Step1Personal = ({ resumeUrl, uploading, onResumeChange, onViewResume, onViewProfile, onUpdateProfile }: Step1PersonalProps) => {
  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Personal Details</h2>
        <p className="text-gray-500 text-sm mt-1">View or update your profile and resume.</p>
      </div>

      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-6">
        <h3 className="text-lg font-semibold text-gray-900 border-b border-gray-100 pb-4">View / Update</h3>

        <div className="border border-blue-100 bg-blue-50/50 rounded-xl divide-y divide-blue-100">
          <div className="flex flex-wrap items-center justify-between gap-3 p-4">
            <span className="text-sm font-semibold text-blue-900">Profile</span>
            <div className="flex items-center gap-2">
              <button type="button" onClick={onViewProfile} aria-label="View profile" className={viewButton}>View</button>
              <button type="button" onClick={onUpdateProfile} aria-label="Update profile" className={updateButton}>Update</button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 p-4">
            <span className="text-sm font-semibold text-blue-900">
              Resume <span className="text-red-500">*</span>
              <span className="block text-xs font-normal text-blue-700/80">PDF, DOC or DOCX, up to 5MB</span>
            </span>
            <div className="flex items-center gap-2">
              {resumeUrl && (
                <button type="button" onClick={onViewResume} aria-label="View resume" className={viewButton}>View</button>
              )}
              <label className={`${updateButton} focus-within:ring-2 focus-within:ring-blue-300 ${uploading ? 'opacity-50 pointer-events-none' : ''}`}>
                {uploading ? 'Uploading...' : resumeUrl ? 'Update' : 'Upload'}
                <input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  aria-label="Update resume"
                  onChange={onResumeChange}
                  disabled={uploading}
                  className="sr-only"
                />
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
