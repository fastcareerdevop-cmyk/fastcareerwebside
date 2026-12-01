import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Building2, UserPlus, X } from 'lucide-react';
import { ExecutiveLeadershipCards } from '../../components/ExecutiveLeadershipCards';

const campusPhotos = [
  { id: 1, label: 'Campus drive interaction', tile: 'md:col-span-3 md:row-span-2' },
  { id: 2, label: 'Placement selection celebrations', tile: 'md:col-span-6' },
  { id: 3, label: 'Corporate HR panel', tile: 'md:col-span-3' },
  { id: 4, label: 'Candidate interactions', tile: 'md:col-span-3' },
  { id: 5, label: 'Face-to-face drives', tile: 'md:col-span-3 md:row-span-2' },
  { id: 10, label: 'FAST pan-India campus community', tile: 'md:col-span-9' },
];

export const CampusGalleryGrid = () => {
  const [activePhoto, setActivePhoto] = useState<(typeof campusPhotos)[number]>();
  const dialog = useRef<HTMLDialogElement>(null);

  const renderPhoto = ({ id, label, tile }: (typeof campusPhotos)[number]) => (
    <button
      key={id}
      type="button"
      aria-label={`View ${label}`}
      aria-haspopup="dialog"
      onClick={() => {
        setActivePhoto({ id, label, tile });
        dialog.current?.showModal();
      }}
      className={`group relative min-h-40 overflow-hidden rounded-xl bg-slate-100 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${tile}`}
    >
      <img
        src={`/team_photos/team_photo_${id}.jpg`}
        alt=""
        loading="lazy"
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105"
      />
      <span className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-slate-900 text-white group-hover:bg-blue-700">
        <ArrowUpRight size={17} aria-hidden="true" />
      </span>
      <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/85 to-transparent px-3 pb-3 pt-8 text-xs font-semibold text-white sm:text-sm">
        {label}
      </span>
    </button>
  );

  return (
    <div className="mt-12 sm:mt-16" aria-labelledby="campus-gallery-title">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="campus-gallery-title" className="text-2xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Glimpses of Our <span className="text-blue-600">Pan-India Campuses</span>
          </h2>
          <p className="mt-2 text-sm text-slate-600">Campus drives and corporate moments across 9 cities.</p>
        </div>
        <Link to="/ca-campus" className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-white px-4 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-50">
          View Campus Details <ArrowUpRight size={16} aria-hidden="true" />
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:auto-rows-[clamp(11rem,17vw,14rem)] md:grid-cols-12">
        {campusPhotos.slice(0, 3).map(renderPhoto)}
        <div className="flex min-h-40 flex-col justify-center rounded-xl bg-gradient-to-br from-[#126191] to-[#0B4C72] p-5 text-white md:col-span-3">
          <p className="text-3xl font-black sm:text-4xl">18+ Years</p>
          <p className="mt-2 text-sm font-semibold">Placement Heritage</p>
          <p className="mt-1 text-xs text-blue-100">Since 2008</p>
        </div>
        {campusPhotos.slice(3).map(renderPhoto)}
      </div>

      <dialog
        ref={dialog}
        aria-label={activePhoto?.label || 'Campus photo'}
        onClose={() => setActivePhoto(undefined)}
        onClick={(event) => { if (event.target === dialog.current) dialog.current?.close(); }}
        className="max-h-[92vh] max-w-[min(94vw,64rem)] overflow-auto rounded-2xl bg-white p-0 shadow-xl backdrop:bg-slate-950/80"
      >
        {activePhoto && (
          <figure className="relative m-0">
            <button type="button" aria-label="Close photo" onClick={() => dialog.current?.close()} className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-slate-900 text-white">
              <X size={18} aria-hidden="true" />
            </button>
            <img src={`/team_photos/team_photo_${activePhoto.id}.jpg`} alt={activePhoto.label} className="max-h-[78vh] w-auto object-contain" />
            <figcaption className="p-3 text-sm font-semibold text-slate-800">{activePhoto.label}</figcaption>
          </figure>
        )}
      </dialog>
    </div>
  );
};

export const CTASection = () => {
  return (
    <section className="py-12 sm:py-16 bg-gradient-to-b from-[#EDF5FF]/60 via-[#F8FAFC] to-[#F1F5F9] border-t border-slate-200/80 relative overflow-hidden" id="contact-leaders">
      
      {/* Background ambient lighting */}
      <div className="absolute top-0 right-1/4 w-[500px] h-[500px] bg-blue-200/30 rounded-full blur-3xl pointer-events-none -z-10" />
      <div className="absolute bottom-10 left-10 w-96 h-96 bg-indigo-100/40 rounded-full blur-3xl pointer-events-none -z-10" />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">

        {/* Bottom Centered CTA Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 text-center">
          <Link to="/register">
            <motion.button 
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              className="w-full sm:w-auto px-7 py-3.5 bg-[#2563EB] hover:bg-blue-700 text-white font-bold rounded-full shadow-lg shadow-blue-600/20 text-xs sm:text-sm flex items-center justify-center gap-2 transition-all"
            >
              <UserPlus size={16} />
              <span>Register as CA Candidate</span>
              <ArrowRight size={15} />
            </motion.button>
          </Link>
          <Link to="/placement-drive">
            <motion.button 
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              className="w-full sm:w-auto px-7 py-3.5 bg-white hover:bg-slate-50 text-[#2563EB] border border-[#2563EB] font-bold rounded-full shadow-xs text-xs sm:text-sm flex items-center justify-center gap-2 transition-all"
            >
              <Building2 size={16} className="text-[#2563EB]" />
              <span>Corporate Recruitment Registration</span>
            </motion.button>
          </Link>
        </div>

        {/* Executive leadership contact cards */}
        <ExecutiveLeadershipCards className="mt-10 mb-0 max-w-xs auto-rows-fr md:max-w-[41rem]" />
        <CampusGalleryGrid />

      </div>
    </section>
  );
};
