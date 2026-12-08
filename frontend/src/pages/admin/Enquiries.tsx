import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { Navigate } from 'react-router-dom';
import { AdminLayout } from '../../layouts/AdminLayout';
import { Button } from '../../components/Button';
import api from '../../services/api';
import type { RootState } from '../../store';

interface Enquiry {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  message: string;
  type: 'contact' | 'employer';
  createdAt: string;
}

interface EnquiryPage {
  enquiries: Enquiry[];
  hasNextPage: boolean;
}

const dateFormat = new Intl.DateTimeFormat('en-IN', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'Asia/Kolkata',
});

function EnquiriesList() {
  const [page, setPage] = useState(1);
  const [revision, setRevision] = useState(0);
  const [data, setData] = useState<EnquiryPage>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(false);
    api.get<EnquiryPage>('/contact', { params: { page }, signal: controller.signal })
      .then(response => setData(response.data))
      .catch(() => { if (!controller.signal.aborted) setError(true); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [page, revision]);

  return (
    <AdminLayout>
      <div className="min-w-0 flex-1 p-4 sm:p-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-bold text-slate-900">Enquiries</h1>
          <Button variant="outline" disabled={loading} onClick={() => setRevision(value => value + 1)}>
            Refresh
          </Button>
        </div>

        {loading ? (
          <p role="status" className="text-slate-600">Loading enquiries…</p>
        ) : error ? (
          <p role="alert" className="text-red-700">Could not load enquiries. Select Refresh to try again.</p>
        ) : data?.enquiries.length ? (
          <div className="space-y-4">
            {data.enquiries.map(enquiry => (
              <article key={enquiry.id} className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <h2 className="break-words text-lg font-semibold text-slate-900">{enquiry.name}</h2>
                  <time dateTime={enquiry.createdAt} className="text-sm text-slate-600">
                    {dateFormat.format(new Date(enquiry.createdAt))}
                  </time>
                </div>
                <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-2 xl:grid-cols-4">
                  <div><dt className="font-semibold text-slate-900">Email</dt><dd className="break-all text-slate-700">{enquiry.email}</dd></div>
                  <div><dt className="font-semibold text-slate-900">Mobile</dt><dd className="break-words text-slate-700">{enquiry.phone}</dd></div>
                  <div><dt className="font-semibold text-slate-900">Organization</dt><dd className="break-words text-slate-700">{enquiry.company || '—'}</dd></div>
                  <div><dt className="font-semibold text-slate-900">Form</dt><dd className="text-slate-700">{enquiry.type === 'employer' ? 'Employer' : 'Contact'}</dd></div>
                </dl>
                <p className="mt-4 whitespace-pre-wrap break-words border-t border-slate-100 pt-3 text-sm text-slate-700">
                  {enquiry.message}
                </p>
              </article>
            ))}
          </div>
        ) : (
          <p className="text-slate-600">{page === 1 ? 'No enquiries yet.' : 'No enquiries on this page.'}</p>
        )}

        {(page > 1 || data?.hasNextPage) && (
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Button variant="outline" disabled={loading || page === 1} onClick={() => setPage(value => value - 1)}>Previous</Button>
            <span className="text-sm text-slate-600">Page {page}</span>
            <Button variant="outline" disabled={loading || error || !data?.hasNextPage} onClick={() => setPage(value => value + 1)}>Next</Button>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}

export function AdminEnquiries() {
  const isAdmin = useSelector((state: RootState) => state.auth.user?.role === 'admin');
  return isAdmin ? <EnquiriesList /> : <Navigate to="/admin/dashboard" replace />;
}
