import toast from 'react-hot-toast';
import React, { useState, useRef, useEffect } from 'react';
import api from '../services/api';
import { useSelector } from 'react-redux';
import type { RootState } from '../store';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { MapPin, Briefcase, IndianRupee, Clock, ArrowLeft, Share2, Bookmark, CheckCircle2, X, Upload, FileText } from 'lucide-react';
import { Button } from '../components/Button';
import { mockJobs } from '../data/mockJobs';

export const getFileNameFromUrl = (url: string) => {
  if (!url) return '';
  const parts = url.split('/');
  const fullName = parts[parts.length - 1];
  const nameParts = fullName.split('-');
  if (nameParts.length > 1 && !isNaN(Number(nameParts[0]))) {
    return nameParts.slice(1).join('-');
  }
  return fullName;
};

export const JobDetails = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [coverLetter, setCoverLetter] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { user } = useSelector((state: RootState) => state.auth);
  
  const [job, setJob] = useState<any>(null);
  const [profileData, setProfileData] = useState<any>(null);
  const [isAlreadyApplied, setIsAlreadyApplied] = useState(false);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await api.get('/users/profile');
        setProfileData(res.data);
      } catch (err) {
        console.error('Failed to fetch profile', err);
      }
    };
    if (user) fetchProfile();
  }, [user]);

  useEffect(() => {
    const checkAppliedStatus = async () => {
      if (!user || !id) return;
      try {
        const res = await api.get('/applications/my');
        if (Array.isArray(res.data)) {
          const hasApplied = res.data.some((app: any) => {
            const jobId = typeof app.job === 'object' && app.job ? app.job._id : app.job;
            return jobId?.toString() === id?.toString();
          });
          setIsAlreadyApplied(hasApplied);
        }
      } catch (err) {
        console.error('Failed to verify application status', err);
      }
    };
    if (user && id) checkAppliedStatus();
  }, [user, id]);

  useEffect(() => {
    const fetchJob = async () => {
      try {
        const res = await api.get(`/jobs/${id}`);
        setJob(res.data);
      } catch (err) {
        console.error("Failed to fetch job", err);
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchJob();
  }, [id]);

  if (loading) {
    return <div className="min-h-[60vh] flex flex-col items-center justify-center font-medium text-slate-600">Loading job details...</div>;
  }

  if (!job) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4">
        <h2 className="text-3xl font-bold text-text mb-4">Job Not Found</h2>
        <p className="text-gray-500 mb-8">The job you are looking for does not exist or has been removed.</p>
        <Button onClick={() => navigate('/jobs')}>Back to Job Listings</Button>
      </div>
    );
  }

  const existingResume = profileData?.resumeUrl || (user as any)?.resumeUrl;

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast.error('Please login to apply for jobs.');
      navigate('/login');
      return;
    }
    if (!resumeFile && !existingResume) {
      toast.error('Please upload a resume.');
      return;
    }

    setIsSubmitting(true);
    try {
      const formData = new FormData();
      if (resumeFile) {
        formData.append('resume', resumeFile);
      } else if (existingResume) {
        formData.append('existingResumeUrl', existingResume);
      }
      if (coverLetter) {
        formData.append('coverLetter', coverLetter);
      }

      await api.post(`/applications/${id}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        }
      });
      
      toast.success('Application submitted successfully!');
      setIsAlreadyApplied(true);
      setShowApplyModal(false);
      setResumeFile(null);
      setCoverLetter(''); 
      setTimeout(() => { navigate('/candidate/openings'); }, 1500);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to submit application. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full bg-gray-50 min-h-screen pb-20 relative">
      {/* Job Header */}
      <div className="fast-page-hero bg-secondary px-4">
        <div className="max-w-4xl mx-auto text-white">
          <Link to="/jobs" className="inline-flex items-center text-gray-400 hover:text-white transition-colors mb-6">
            <ArrowLeft size={16} className="mr-2" /> Back to jobs
          </Link>
          
          <div className="flex flex-wrap items-center gap-3 mb-2">
            <h1 className="text-3xl md:text-4xl font-bold">{job.title}</h1>
            {isAlreadyApplied && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-xs font-semibold">
                <CheckCircle2 size={14} className="text-emerald-400" /> Already Applied
              </span>
            )}
          </div>
          <p className="text-xl text-primary font-medium mb-6">{job.company}</p>
          
          <div className="flex flex-wrap gap-4 text-sm text-gray-300">
            <span className="flex items-center gap-1.5"><MapPin size={18} /> {job.location || 'Pan India'}</span>
            <span className="flex items-center gap-1.5"><Briefcase size={18} /> {job.type || 'Full-time'}</span>
            <span className="flex items-center gap-1.5">
              <IndianRupee size={18} /> 
              {job.salaryRange || (job.salaryMin ? `₹${(job.salaryMin / 100000).toFixed(1)}L - ₹${(job.salaryMax / 100000).toFixed(1)}L` : 'Best in Industry')}
            </span>
            <span className="flex items-center gap-1.5"><Clock size={18} /> Posted {job.createdAt ? new Date(job.createdAt).toLocaleDateString() : 'Recently'}</span>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-4xl mx-auto px-4 -mt-8 relative z-10">
        <div className="bg-white rounded-3xl p-8 md:p-10 shadow-sm border border-gray-100">
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100 pb-8 mb-8">
            <div className="flex flex-wrap items-center gap-4">
              {isAlreadyApplied ? (
                <div className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-50 text-emerald-700 font-semibold border border-emerald-200 rounded-xl shadow-sm">
                  <CheckCircle2 size={18} className="text-emerald-600" />
                  Already Applied
                </div>
              ) : (
                <Button onClick={() => setShowApplyModal(true)}>Apply Now</Button>
              )}
              <Button variant="outline" className="px-4"><Bookmark size={20} /></Button>
              <Button variant="outline" className="px-4"><Share2 size={20} /></Button>
            </div>
            <p className="text-sm text-gray-500 font-medium">Over 50 applicants</p>
          </div>

          <div className="space-y-10">
            <section>
              <h3 className="text-xl font-bold text-text mb-4">Job Description</h3>
              <p className="text-gray-600 leading-relaxed text-lg">
                {job.description}
              </p>
            </section>

            <section>
              <h3 className="text-xl font-bold text-text mb-4">Key Responsibilities</h3>
              <ul className="space-y-3">
                {job.responsibilities?.map((item: string, idx: number) => (
                  <li key={idx} className="flex items-start">
                    <CheckCircle2 className="w-5 h-5 text-primary mt-0.5 mr-3 flex-shrink-0" />
                    <span className="text-gray-600 leading-relaxed">{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section>
              <h3 className="text-xl font-bold text-text mb-4">Requirements & Qualifications</h3>
              <ul className="space-y-3">
                {job.requirements?.map((item: string, idx: number) => (
                  <li key={idx} className="flex items-start">
                    <span className="w-2 h-2 rounded-full bg-gray-400 mt-2 mr-3 flex-shrink-0"></span>
                    <span className="text-gray-600 leading-relaxed">{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          </div>
          
          <div className="mt-12 pt-8 border-t border-gray-100 text-center">
            {isAlreadyApplied ? (
              <div className="inline-flex items-center gap-2.5 px-6 py-3.5 bg-emerald-50 text-emerald-800 font-bold border border-emerald-200 rounded-2xl text-base shadow-sm">
                <CheckCircle2 size={22} className="text-emerald-600" />
                You have already submitted an application for this position
              </div>
            ) : (
              <>
                <h3 className="text-lg font-bold text-text mb-4">Ready to advance your career?</h3>
                <Button size="lg" onClick={() => setShowApplyModal(true)}>Apply for this position</Button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Apply Modal */}
      {showApplyModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl">
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
              <h3 className="font-bold text-lg text-text">Apply for {job.title}</h3>
              <button onClick={() => setShowApplyModal(false)} className="text-gray-400 hover:text-gray-600 transition-colors">
                <X size={24} />
              </button>
            </div>
            
            <form onSubmit={handleApply} className="p-6">
              <div className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Resume / CV *</label>
                  <div className="border-2 border-dashed border-indigo-200 rounded-2xl p-6 text-center hover:border-indigo-500 transition-colors cursor-pointer bg-indigo-50/30" onClick={() => fileInputRef.current?.click()}>
                    <Upload className="w-8 h-8 text-indigo-500 mx-auto mb-2" />
                    {resumeFile ? (
                      <p className="text-sm font-semibold text-emerald-600 flex items-center justify-center gap-1.5">
                        <CheckCircle2 size={16} /> {resumeFile.name}
                      </p>
                    ) : existingResume ? (
                      <div className="space-y-1">
                        <p className="text-sm font-bold text-indigo-800 flex items-center justify-center gap-1.5">
                          <CheckCircle2 size={16} className="text-emerald-500" /> {getFileNameFromUrl(existingResume)}
                        </p>
                        <span className="inline-block text-[11px] font-medium bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-md">
                          ✓ Auto-fetched from Profile
                        </span>
                        <p className="text-xs text-slate-500 mt-1">(Click here if you want to upload a different resume file)</p>
                      </div>
                    ) : (
                      <p className="text-sm font-medium text-slate-700">Click to upload your resume (PDF/DOCX)</p>
                    )}
                    <p className="text-xs text-slate-400 mt-2">PDF, DOCX up to 5MB</p>
                    <input type="file" className="hidden" accept=".pdf,.doc,.docx" ref={fileInputRef} onChange={(e) => setResumeFile(e.target.files ? e.target.files[0] : null)} />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Cover Letter (Optional)</label>
                  <textarea 
                    className="w-full border border-gray-300 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-shadow"
                    rows={4}
                    value={coverLetter}
                    onChange={(e) => setCoverLetter(e.target.value)}
                    placeholder="Briefly explain why you're a great fit for this role..."
                  ></textarea>
                </div>
              </div>
              
              <div className="mt-8 flex justify-end gap-3">
                <Button type="button" variant="outline" onClick={() => setShowApplyModal(false)}>Cancel</Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? 'Submitting...' : 'Submit Application'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
