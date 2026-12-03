import toast from 'react-hot-toast';
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  MapPin,
  Search,
  ChevronDown,
  Check,
  X,
  Building2,
  Briefcase,
  Zap,
  TrendingUp,
  GraduationCap,
  FileText,
  Mail,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  UploadCloud,
  CheckCircle2,
  AlertCircle,
  Plus,
  Trash2,
  BookOpen
} from 'lucide-react';
import { register, reset } from '../../store/authSlice';
import type { AppDispatch, RootState } from '../../store';
import api from '../../services/api';
import authService from '../../services/authService';
import {
  ALL_CITIES,
  ATTEMPTS,
  CA_EXAM_MONTHS,
  YEARS,
  YEARS_1970,
  EXPERIENCE_YEARS_OPTIONS,
  NOTICE_PERIOD_OPTIONS,
  CTC_OPTIONS,
  getLaterExamSession,
  RANKER_OPTIONS,
  ARTICLESHIP_TYPES,
  CA_FIRMS,
  MONTHS,
  NATURE_OF_WORK,
  PARTNER_OPTIONS,
  ARTICLESHIP_CITIES,
  TOP_CA_CITIES,
  BOARDS,
  COLLEGES
} from '../../utils/constants';
import { CityDropdownInput } from '../../components/CityDropdownInput';
import { IndustrialTrainingModal } from '../../components/IndustrialTrainingModal';

const GRADUATION_DEGREES = ['B.Com', 'B.Com (Hons)', 'BBA', 'BMS', 'BA', 'B.Sc', 'Other'];

const POPULAR_CITIES = [
  'Mumbai', 'Delhi', 'Bengaluru', 'Hyderabad', 'Pune', 'Kolkata',
  'Ahmedabad', 'Chennai', 'Jaipur', 'Indore', 'Chandigarh', 'Lucknow',
  'Surat', 'Noida', 'Gurgaon', 'Bhopal', 'Vadodara', 'Kanpur'
];

const DOB_DAYS = Array.from({ length: 31 }, (_, i) => String(i + 1).padStart(2, '0'));
const DOB_MONTHS = [
  { value: '01', label: 'Jan (01)' },
  { value: '02', label: 'Feb (02)' },
  { value: '03', label: 'Mar (03)' },
  { value: '04', label: 'Apr (04)' },
  { value: '05', label: 'May (05)' },
  { value: '06', label: 'Jun (06)' },
  { value: '07', label: 'Jul (07)' },
  { value: '08', label: 'Aug (08)' },
  { value: '09', label: 'Sep (09)' },
  { value: '10', label: 'Oct (10)' },
  { value: '11', label: 'Nov (11)' },
  { value: '12', label: 'Dec (12)' },
];
// Birth years from recent years down to 1940 (covering all freshers to senior experienced candidates)
const CURRENT_YEAR = new Date().getFullYear();
const MAX_DOB_YEAR = Math.max(CURRENT_YEAR - 14, 2012);
const MIN_DOB_YEAR = 1940;
const DOB_YEARS = Array.from({ length: MAX_DOB_YEAR - MIN_DOB_YEAR + 1 }, (_, i) => String(MAX_DOB_YEAR - i));

export const Register = () => {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [industrialModalOpen, setIndustrialModalOpen] = useState(false);

  // Candidate Specific Fields
  const [phone, setPhone] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [dobDay, setDobDay] = useState('');
  const [dobMonth, setDobMonth] = useState('');
  const [dobYear, setDobYear] = useState('');

  // Synchronize Day, Month, Year when dateOfBirth changes (e.g. from resume scan)
  useEffect(() => {
    if (dateOfBirth && dateOfBirth.includes('-')) {
      const parts = dateOfBirth.split('-');
      if (parts.length === 3) {
        if (parts[0] !== dobYear) setDobYear(parts[0]);
        if (parts[1] !== dobMonth) setDobMonth(parts[1]);
        if (parts[2] !== dobDay) setDobDay(parts[2]);
      }
    } else if (!dateOfBirth) {
      setDobDay('');
      setDobMonth('');
      setDobYear('');
    }
  }, [dateOfBirth]);

  const handleDobPartChange = (part: 'day' | 'month' | 'year', val: string) => {
    const nextDay = part === 'day' ? val : dobDay;
    const nextMonth = part === 'month' ? val : dobMonth;
    const nextYear = part === 'year' ? val : dobYear;

    if (part === 'day') setDobDay(val);
    if (part === 'month') setDobMonth(val);
    if (part === 'year') setDobYear(val);

    if (nextYear && nextMonth && nextDay) {
      setDateOfBirth(`${nextYear}-${nextMonth}-${nextDay}`);
      if (fieldErrors.dateOfBirth) setFieldErrors(prev => ({ ...prev, dateOfBirth: '' }));
    } else {
      setDateOfBirth('');
    }
  };

  const [currentCity, setCurrentCity] = useState('');
  const [customCityInput, setCustomCityInput] = useState('');
  const [workStatus, setWorkStatus] = useState<'fresher' | 'experienced'>('fresher');
  const [experienceYears, setExperienceYears] = useState('');
  const [caFinalCompletionYear, setCaFinalCompletionYear] = useState('');
  const [currentCompanyName, setCurrentCompanyName] = useState('');
  const [currentDesignation, setCurrentDesignation] = useState('');
  const [currentCTC, setCurrentCTC] = useState('');
  const [expectedCTC, setExpectedCTC] = useState('');
  const [isCustomCurrentCTC, setIsCustomCurrentCTC] = useState(false);
  const [isCustomExpectedCTC, setIsCustomExpectedCTC] = useState(false);
  const [workProfile, setWorkProfile] = useState('');
  const [noticePeriod, setNoticePeriod] = useState('');
  const [isCustomNoticePeriod, setIsCustomNoticePeriod] = useState(false);
  const [linkedinUrl, setLinkedinUrl] = useState('');
  const [cgpaPercentage, setCgpaPercentage] = useState('');

  // Academic Qualifications State (10th, 12th & Graduation)
  const [class10Percentage, setClass10Percentage] = useState('');
  const [class10Board, setClass10Board] = useState('CBSE');
  const [class10Year, setClass10Year] = useState('');

  const [class12Percentage, setClass12Percentage] = useState('');
  const [class12Board, setClass12Board] = useState('CBSE');
  const [class12Year, setClass12Year] = useState('');

  const [graduationStatus, setGraduationStatus] = useState<'Completed' | 'Pursuing' | 'Not Pursuing'>('Completed');
  const [graduationDegree, setGraduationDegree] = useState('B.Com');
  const [graduationCustomDegree, setGraduationCustomDegree] = useState('');
  const [graduationCollege, setGraduationCollege] = useState('');
  const [graduationCustomCollege, setGraduationCustomCollege] = useState('');
  const [graduationPercentage, setGraduationPercentage] = useState('');
  const [graduationYear, setGraduationYear] = useState('');
  const [graduationType, setGraduationType] = useState<'REGULAR' | 'CORRESPONDENCE'>('REGULAR');

  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const uploadedResume = useRef<{ file: File; url: string } | null>(null);
  const selectedResume = useRef<File | null>(null);
  const pendingResume = useRef<{ file: File; result: Promise<{ resumeUrl?: string }> } | null>(null);
  const availabilityChecks = useRef(new Map<string, { expires: number; result: Promise<boolean> }>());

  const checkAvailability = (key: string, request: () => Promise<boolean>) => {
    const cached = availabilityChecks.current.get(key);
    if (cached && cached.expires > Date.now()) return cached.result;
    const entry = { expires: Date.now() + 30_000, result: request() };
    if (availabilityChecks.current.size >= 10) availabilityChecks.current.clear();
    availabilityChecks.current.set(key, entry);
    void entry.result.catch(() => {
      if (availabilityChecks.current.get(key) === entry) availabilityChecks.current.delete(key);
    });
    return entry.result;
  };

  const emailExists = (address: string) => checkAvailability(`email:${address}`, async () =>
    Boolean((await api.get('/users/check-email', { params: { email: address } })).data.exists));
  const phoneExists = (number: string) => checkAvailability(`phone:${number}`, async () =>
    (await authService.checkPhone(number)).exists);
  const [isDragOver, setIsDragOver] = useState(false);
  const [isScanningResume, setIsScanningResume] = useState(false);
  const [scannedFields, setScannedFields] = useState<string[]>([]);

  // Articleship Details State (for Freshers)
  const [articleships, setArticleships] = useState<Array<{
    type: string;
    customType?: string;
    firmName: string;
    customFirmName?: string;
    city: string;
    noOfPartners: string;
    noOfMonths: string;
  }>>([
    { type: 'Articleship', firmName: '', city: '', noOfPartners: '1', noOfMonths: '36' }
  ]);
  const [articleshipCompletionMonth, setArticleshipCompletionMonth] = useState('May');
  const [articleshipCompletionYear, setArticleshipCompletionYear] = useState(String(new Date().getFullYear()));
  const [selectedNatureOfWork, setSelectedNatureOfWork] = useState<string[]>([]);
  const [otherNatureOfWork, setOtherNatureOfWork] = useState('');
  const [gmcsCompleted, setGmcsCompleted] = useState<'Yes' | 'No' | ''>('');
  const [industrialTrainee, setIndustrialTrainee] = useState<'Yes' | 'No' | ''>('');
  const [listedCompanyWork, setListedCompanyWork] = useState<'Yes' | 'No' | ''>('');
  const [big6Articleship, setBig6Articleship] = useState<'Yes' | 'No' | ''>('');

  const addArticleship = () => {
    setArticleships(prev => [
      ...prev,
      { type: 'Articleship', firmName: '', city: '', noOfPartners: '1', noOfMonths: '0' }
    ]);
  };

  const removeArticleship = (idx: number) => {
    setArticleships(prev => prev.filter((_, i) => i !== idx));
  };

  const updateArticleship = (idx: number, field: string, val: string) => {
    setArticleships(prev => {
      const next = [...prev];
      next[idx] = { ...next[idx], [field]: val };
      return next;
    });
  };

  const toggleNatureWork = (work: string) => {
    setSelectedNatureOfWork(prev =>
      prev.includes(work) ? prev.filter(w => w !== work) : [...prev, work]
    );
  };

  // CA Intermediate Examination State
  const [caInter, setCaInter] = useState({
    bothGroups1stAttempt: false,
    group1Attempts: '1',
    group1Month: 'May',
    group1Year: '2020',
    group2Attempts: '1',
    group2Month: 'May',
    group2Year: '2020',
    ranker: 'No Rank',
    completionSessionMonth: 'May',
    completionSessionYear: '2020',
  });

  const handleCaInterChange = (field: string, value: any) => {
    setCaInter(prev => {
      const next = { ...prev, [field]: value };
      if (field === 'bothGroups1stAttempt' && value === true) {
        next.group1Attempts = '1';
        next.group2Attempts = '1';
        if (next.group1Month) next.group2Month = next.group1Month;
        if (next.group1Year) next.group2Year = next.group1Year;
        if (next.group1Month) next.completionSessionMonth = next.group1Month;
        if (next.group1Year) next.completionSessionYear = next.group1Year;
      } else if (next.bothGroups1stAttempt) {
        if (field === 'group1Month') {
          next.group2Month = value;
          next.completionSessionMonth = value;
        }
        if (field === 'group1Year') {
          next.group2Year = value;
          next.completionSessionYear = value;
        }
      } else if (
        field === 'group1Month' ||
        field === 'group1Year' ||
        field === 'group2Month' ||
        field === 'group2Year' ||
        field === 'bothGroups1stAttempt'
      ) {
        const later = getLaterExamSession(
          next.group1Month,
          next.group1Year,
          next.group2Month,
          next.group2Year
        );
        if (later.month) next.completionSessionMonth = later.month;
        if (later.year) next.completionSessionYear = later.year;
      }
      return next;
    });
  };

  // CA Final Examination State
  const [caFinal, setCaFinal] = useState({
    bothGroups1stAttempt: false,
    group1Attempts: '1',
    group1Month: 'May',
    group1Year: '2023',
    group2Attempts: '1',
    group2Month: 'May',
    group2Year: '2023',
    ranker: 'No Rank',
    completionSessionMonth: 'May',
    completionSessionYear: '2023',
    percentage: '',
  });

  const handleCaFinalChange = (field: string, value: any) => {
    setCaFinal(prev => {
      const next = { ...prev, [field]: value };
      if (field === 'bothGroups1stAttempt' && value === true) {
        next.group1Attempts = '1';
        next.group2Attempts = '1';
        if (next.group1Month) next.group2Month = next.group1Month;
        if (next.group1Year) next.group2Year = next.group1Year;
        if (next.group1Month) next.completionSessionMonth = next.group1Month;
        if (next.group1Year) next.completionSessionYear = next.group1Year;
        if (next.group1Year) setCaFinalCompletionYear(next.group1Year);
      } else if (next.bothGroups1stAttempt) {
        if (field === 'group1Month') {
          next.group2Month = value;
          next.completionSessionMonth = value;
        }
        if (field === 'group1Year') {
          next.group2Year = value;
          next.completionSessionYear = value;
          setCaFinalCompletionYear(value || '');
        }
      } else if (
        field === 'group1Month' ||
        field === 'group1Year' ||
        field === 'group2Month' ||
        field === 'group2Year' ||
        field === 'bothGroups1stAttempt'
      ) {
        const later = getLaterExamSession(
          next.group1Month,
          next.group1Year,
          next.group2Month,
          next.group2Year
        );
        if (later.month) next.completionSessionMonth = later.month;
        if (later.year) {
          next.completionSessionYear = later.year;
          setCaFinalCompletionYear(later.year);
        }
      } else if (field === 'completionSessionYear') {
        setCaFinalCompletionYear(value || '');
      }
      return next;
    });
  };

  // Searchable City Dropdown state
  const [cityDropdownOpen, setCityDropdownOpen] = useState(false);
  const [citySearchQuery, setCitySearchQuery] = useState('');
  const cityDropdownRef = useRef<HTMLDivElement>(null);
  const cityInputRef = useRef<HTMLInputElement>(null);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (cityDropdownRef.current && !cityDropdownRef.current.contains(event.target as Node)) {
        setCityDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Filter cities based on search input
  const filteredCities = useMemo(() => {
    const query = citySearchQuery.trim().toLowerCase();
    if (!query) {
      return ALL_CITIES.slice(0, 100);
    }
    return ALL_CITIES.filter(c => c.toLowerCase().includes(query)).slice(0, 100);
  }, [citySearchQuery]);

  const [formError, setFormError] = useState<string>('');
  const [fieldErrors, setFieldErrors] = useState<{ [key: string]: string }>({});
  const [isCheckingEmail, setIsCheckingEmail] = useState(false);
  const [isCheckingPhone, setIsCheckingPhone] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const checkEmailUnique = async (emailVal: string) => {
    const trimmed = emailVal.toLowerCase().trim();
    if (!trimmed) {
      setFieldErrors(prev => ({ ...prev, email: 'Please fill this field: Work / Personal Email' }));
      return false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmed)) {
      setFieldErrors(prev => ({ ...prev, email: 'Please enter a valid email address (e.g. rahul@ca.org.in).' }));
      return false;
    }
    try {
      setIsCheckingEmail(true);
      if (await emailExists(trimmed)) {
        setFieldErrors(prev => ({
          ...prev,
          email: `This email is already registered. Please enter a different email address.`
        }));
        return false;
      } else {
        setFieldErrors(prev => {
          const copy = { ...prev };
          delete copy.email;
          return copy;
        });
        return true;
      }
    } catch (error) {
      console.error('Error checking email:', error);
      return true;
    } finally {
      setIsCheckingEmail(false);
    }
  };

  const checkPhoneUnique = async (phoneVal: string): Promise<string | undefined> => {
    const normalized = phoneVal.replace(/\D/g, '');
    if (normalized.length !== 10) {
      return 'Please enter a valid 10-digit mobile number.';
    }

    try {
      setIsCheckingPhone(true);
      if (await phoneExists(normalized)) {
        const message = 'This mobile number is already registered. Please sign in or use a different number.';
        setFieldErrors(prev => ({ ...prev, phone: message }));
        return message;
      }

      setFieldErrors(prev => {
        const copy = { ...prev };
        delete copy.phone;
        return copy;
      });
      return undefined;
    } catch (error) {
      console.warn('Error checking phone number (allowing submission to backend verification):', error);
      setFieldErrors(prev => {
        const copy = { ...prev };
        delete copy.phone;
        return copy;
      });
      return undefined;
    } finally {
      setIsCheckingPhone(false);
    }
  };

  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const typeParam = searchParams.get('type');
  const [role, setRole] = useState<'candidate' | 'employer'>(
    typeParam === 'employer' ? 'employer' : 'candidate'
  );

  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();

  const { user, isLoading, isError, isSuccess, message } = useSelector(
    (state: RootState) => state.auth
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    // Clear stale auth messages on mount and unmount
    dispatch(reset());
    return () => {
      dispatch(reset());
    };
  }, [dispatch]);

  useEffect(() => {
    if (isError && message) {
      const lower = message.toLowerCase();
      if (lower.includes('email') || lower.includes('already registered')) {
        const msg = `This email is already registered. Please enter a different email address.`;
        setFieldErrors(prev => ({ ...prev, email: msg }));
        setFormError(msg);
        const el = document.getElementById('email');
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          (el as HTMLElement).focus?.();
        }
      } else if (lower.includes('phone') || lower.includes('mobile')) {
        const msg = `This mobile number is already registered. Please use a different number.`;
        setFieldErrors(prev => ({ ...prev, phone: msg }));
        setFormError(msg);
        const el = document.getElementById('phone');
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          (el as HTMLElement).focus?.();
        }
      } else {
        setFormError(message);
      }
      toast.error(message, { duration: 6000 });
      dispatch(reset());
      return;
    }
    if (isSuccess || user) {
      if (user?.role === 'candidate') {
        navigate('/candidate/dashboard');
      } else if (user?.role === 'employer') {
        navigate('/employer/dashboard');
      } else {
        navigate('/');
      }
    }
    dispatch(reset());
  }, [user, isError, isSuccess, message, navigate, dispatch]);

  const processResumeFile = async (file: File) => {
    if (!file) return;
    const ext = file.name.toLowerCase();
    if (!ext.endsWith('.pdf') && !ext.endsWith('.docx') && !ext.endsWith('.doc')) {
      toast.error('Please upload a valid PDF or DOCX resume.');
      return;
    }

    selectedResume.current = file;
    uploadedResume.current = null;
    setResumeFile(file);
    setFieldErrors(prev => ({ ...prev, resumeFile: '' }));
    setIsScanningResume(true);
    setScannedFields([]);

    try {
      const result = import('../../utils/resumeParser').then(({ parseResumeFile }) => parseResumeFile(file));
      pendingResume.current = { file, result };
      const parsed = await result;
      if (selectedResume.current !== file) return;
      const extracted: string[] = [];

      if (parsed.firstName) {
        setFirstName(parsed.firstName);
        extracted.push('First Name');
      }
      if (parsed.lastName) {
        setLastName(parsed.lastName);
        extracted.push('Last Name');
      }
      if (parsed.email) {
        setEmail(parsed.email);
        extracted.push('Email');
      }
      if (parsed.phone) {
        setPhone(parsed.phone);
        extracted.push('Phone');
      }
      if (parsed.dateOfBirth) {
        setDateOfBirth(parsed.dateOfBirth);
        extracted.push('Date of Birth');
      }
      if (parsed.city) {
        setCurrentCity(parsed.city);
        extracted.push('City');
      }
      if (parsed.linkedinUrl) {
        setLinkedinUrl(parsed.linkedinUrl);
        extracted.push('LinkedIn');
      }
      if (parsed.workStatus === 'experienced' || parsed.isExperienced) {
        setWorkStatus('experienced');
        if (parsed.experienceYears) {
          setExperienceYears(parsed.experienceYears);
        }
        if (parsed.currentCompanyName) {
          setCurrentCompanyName(parsed.currentCompanyName);
          extracted.push('Company');
        }
        if (parsed.currentDesignation) {
          setCurrentDesignation(parsed.currentDesignation);
          extracted.push('Designation');
        }
        if (parsed.workProfile) {
          setWorkProfile(parsed.workProfile);
          extracted.push('Work Profile');
        }
        if (parsed.noticePeriod) {
          setNoticePeriod(parsed.noticePeriod);
          extracted.push('Notice Period');
        }
        extracted.push('Experience Stage');
      } else if (parsed.workStatus === 'fresher' || parsed.isFresherCA) {
        setWorkStatus('fresher');
        extracted.push('Fresher Profile');
      }

      if (parsed.articleshipFirm || parsed.articleshipCity) {
        setArticleships(prev => {
          const updated = [...prev];
          if (parsed.articleshipFirm) updated[0].firmName = parsed.articleshipFirm;
          if (parsed.articleshipCity) updated[0].city = parsed.articleshipCity;
          return updated;
        });
        extracted.push('Articleship Firm');
      }
      if (parsed.natureOfWork) {
        const parts = parsed.natureOfWork.split(',').map((w: string) => w.trim()).filter(Boolean);
        if (parts.length > 0) {
          setSelectedNatureOfWork(prev => Array.from(new Set([...prev, ...parts])));
          extracted.push('Nature of Work');
        }
      }
      if (parsed.industrialTrainee) setIndustrialTrainee(parsed.industrialTrainee as 'Yes' | 'No');
      if (parsed.gmcsCompleted) setGmcsCompleted(parsed.gmcsCompleted as 'Yes' | 'No');
      if (parsed.caFinalCompletionYear || parsed.caFinalYear) {
        const yearVal = parsed.caFinalCompletionYear || parsed.caFinalYear;
        if (yearVal) {
          setCaFinalCompletionYear(yearVal);
        }
      }
      if (parsed.caInterBothGroups1stAttempt !== undefined || parsed.caInterGroup1Year || parsed.caInterYear) {
        setCaInter(prev => {
          const next = { ...prev };
          if (parsed.caInterBothGroups1stAttempt !== undefined) {
            next.bothGroups1stAttempt = parsed.caInterBothGroups1stAttempt;
          }
          if (parsed.caInterGroup1Attempts) next.group1Attempts = parsed.caInterGroup1Attempts;
          if (parsed.caInterGroup1Month) next.group1Month = parsed.caInterGroup1Month;
          if (parsed.caInterGroup1Year) next.group1Year = parsed.caInterGroup1Year;
          if (parsed.caInterGroup2Attempts) next.group2Attempts = parsed.caInterGroup2Attempts;
          if (parsed.caInterGroup2Month) next.group2Month = parsed.caInterGroup2Month;
          if (parsed.caInterGroup2Year) next.group2Year = parsed.caInterGroup2Year;
          if (parsed.caInterRanker) next.ranker = parsed.caInterRanker;
          if (parsed.caInterCompletionMonth) next.completionSessionMonth = parsed.caInterCompletionMonth;
          if (parsed.caInterCompletionYear) next.completionSessionYear = parsed.caInterCompletionYear;
          return next;
        });
        extracted.push('CA Inter Details');
      }
      if (parsed.caFinalBothGroups1stAttempt !== undefined || parsed.caFinalGroup1Year || parsed.caFinalYear) {
        setCaFinal(prev => {
          const next = { ...prev };
          if (parsed.caFinalBothGroups1stAttempt !== undefined) {
            next.bothGroups1stAttempt = parsed.caFinalBothGroups1stAttempt;
          }
          if (parsed.caFinalGroup1Attempts) next.group1Attempts = parsed.caFinalGroup1Attempts;
          if (parsed.caFinalGroup1Month) next.group1Month = parsed.caFinalGroup1Month;
          if (parsed.caFinalGroup1Year) next.group1Year = parsed.caFinalGroup1Year;
          if (parsed.caFinalGroup2Attempts) next.group2Attempts = parsed.caFinalGroup2Attempts;
          if (parsed.caFinalGroup2Month) next.group2Month = parsed.caFinalGroup2Month;
          if (parsed.caFinalGroup2Year) next.group2Year = parsed.caFinalGroup2Year;
          if (parsed.caFinalRanker) next.ranker = parsed.caFinalRanker;
          if (parsed.caFinalCompletionMonth) next.completionSessionMonth = parsed.caFinalCompletionMonth;
          if (parsed.caFinalCompletionYear) {
            next.completionSessionYear = parsed.caFinalCompletionYear;
            setCaFinalCompletionYear(parsed.caFinalCompletionYear);
          }
          if (parsed.caFinalPercentage) {
            next.percentage = parsed.caFinalPercentage;
          }
          return next;
        });
        extracted.push('CA Final Details');
      }

      if (parsed.cgpaPercentage) {
        setCgpaPercentage(parsed.cgpaPercentage);
        extracted.push('CGPA / Percentage');
      }

      if (parsed.class10Percentage) {
        setClass10Percentage(parsed.class10Percentage);
        extracted.push('10th %');
      }
      if (parsed.class10Board) {
        if (BOARDS.includes(parsed.class10Board)) {
          setClass10Board(parsed.class10Board);
        } else if (parsed.class10Board.toLowerCase().includes('state')) {
          setClass10Board('State Board');
        } else if (parsed.class10Board.toLowerCase().includes('icse')) {
          setClass10Board('ICSE');
        } else {
          setClass10Board('CBSE');
        }
      }
      if (parsed.class10Year) {
        setClass10Year(parsed.class10Year);
      }

      if (parsed.class12Percentage) {
        setClass12Percentage(parsed.class12Percentage);
        extracted.push('12th %');
      }
      if (parsed.class12Board) {
        if (BOARDS.includes(parsed.class12Board)) {
          setClass12Board(parsed.class12Board);
        } else if (parsed.class12Board.toLowerCase().includes('state')) {
          setClass12Board('State Board');
        } else if (parsed.class12Board.toLowerCase().includes('icse')) {
          setClass12Board('ICSE');
        } else {
          setClass12Board('CBSE');
        }
      }
      if (parsed.class12Year) {
        setClass12Year(parsed.class12Year);
      }

      if (parsed.graduationCollege || parsed.graduationYear || parsed.graduationPercentage) {
        setGraduationStatus('Completed');
        if (parsed.graduationCollege) {
          setGraduationCollege(parsed.graduationCollege);
          extracted.push('College');
        }
        if (parsed.graduationYear) {
          setGraduationYear(parsed.graduationYear);
        }
        if (parsed.graduationPercentage) {
          setGraduationPercentage(parsed.graduationPercentage);
          extracted.push('Graduation %');
        }
      }

      if (parsed.resumeUrl) {
        uploadedResume.current = { file, url: parsed.resumeUrl };
      }

      setScannedFields(extracted);

      if (extracted.length > 0) {
        toast.success(
          `Resume scanned! Auto-filled: ${extracted.join(', ')}. Please set a password to register.`,
          { duration: 6000, icon: '' }
        );
      } else {
        toast.success('Resume attached successfully! Please fill in the details below.', { icon: '' });
      }
    } catch (error) {
      console.error('Failed to parse resume:', error);
      toast.success('Resume attached! Please complete your details below.', { icon: '' });
    } finally {
      if (selectedResume.current === file) setIsScanningResume(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processResumeFile(e.dataTransfer.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting || isUploading || isLoading) return;

    setFormError('');
    const newErrors: { [key: string]: string } = {};

    if (!firstName.trim()) {
      newErrors.firstName = 'Please fill this field: First Name';
    }

    if (!lastName.trim()) {
      newErrors.lastName = 'Please fill this field: Last Name';
    }

    const trimmedEmail = email.toLowerCase().trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!trimmedEmail) {
      newErrors.email = 'Please fill this field: Work / Personal Email';
    } else if (!emailRegex.test(trimmedEmail)) {
      newErrors.email = 'Please enter a valid email address (e.g. rahul@ca.org.in).';
    }

    if (!password) {
      newErrors.password = 'Please fill this field: Create Password';
    } else if (password.length < 4) {
      newErrors.password = 'Password must be at least 4 digits / characters.';
    }

    if (role === 'candidate') {
      const cleanPhone = phone.replace(/\D/g, '');
      if (!cleanPhone) {
        newErrors.phone = 'Please fill this field: Mobile Number';
      } else if (cleanPhone.length !== 10) {
        newErrors.phone = 'Please enter a valid 10-digit mobile number.';
      }

      if (!dateOfBirth) {
        newErrors.dateOfBirth = 'Please fill this field: Date of Birth';
      }

      const effectiveCity = currentCity === 'Other' ? customCityInput.trim() : currentCity.trim();
      if (!effectiveCity) {
        newErrors.currentCity = 'Please fill this field: Current Location';
      }

      if (workStatus === 'experienced') {
        if (!caFinalCompletionYear) {
          newErrors.caFinalCompletionYear = 'Please fill this field: Which CA Final Year Completed?';
        }
        if (!experienceYears) {
          newErrors.experienceYears = 'Please fill this field: Total Work Experience';
        }
        if (!currentCompanyName.trim()) {
          newErrors.currentCompanyName = 'Please fill this field: Current / Most Recent Company Name';
        }
        if (!currentDesignation.trim()) {
          newErrors.currentDesignation = 'Please fill this field: Current Designation';
        }
        if (!workProfile.trim()) {
          newErrors.workProfile = 'Please fill this field: Work Profile / Domain';
        }
        if (!noticePeriod.trim()) {
          newErrors.noticePeriod = 'Please fill this field: Notice Period';
        }
        if (!currentCTC.trim()) {
          newErrors.currentCTC = 'Please fill this field: Current CTC (LPA)';
        }
        if (!expectedCTC.trim()) {
          newErrors.expectedCTC = 'Please fill this field: Expected CTC (LPA)';
        }
        if (!big6Articleship) {
          newErrors.big6Articleship = 'Please select Yes or No: Have you completed your articleship from any of the Big 6 Audit Firms?';
        }
      }

      if (workStatus === 'fresher') {
        articleships.forEach((art, idx) => {
          const firmVal = art.firmName === 'Other' ? (art.customFirmName || '').trim() : art.firmName.trim();
          if (!firmVal) {
            newErrors[`articleshipFirm_${idx}`] = `Please fill Firm Name for Articleship Firm #${idx + 1}`;
          }
          if (!art.city.trim()) {
            newErrors[`articleshipCity_${idx}`] = `Please select City for Articleship Firm #${idx + 1}`;
          }
          if (!art.noOfMonths || parseInt(art.noOfMonths, 10) <= 0) {
            newErrors[`articleshipMonths_${idx}`] = `Please enter Duration (Months) for Articleship Firm #${idx + 1}`;
          }
        });

        const totalMonths = articleships.reduce((acc, curr) => acc + (parseInt(curr.noOfMonths, 10) || 0), 0);
        if (totalMonths !== 24 && totalMonths !== 36) {
          newErrors.articleshipMonths = `Total Articleship duration across all firms must be exactly 24 Months (New Scheme) or 36 Months (Old Scheme). Current total: ${totalMonths} Months.`;
        }

        if (!articleshipCompletionMonth || !articleshipCompletionYear) {
          newErrors.articleshipCompletionDate = 'Please select Articleship Completion Date (Month and Year)';
        }
        if (!gmcsCompleted) {
          newErrors.gmcsCompleted = 'Please select: GMCS Completed? (Yes or No)';
        }
        if (!industrialTrainee) {
          newErrors.industrialTrainee = 'Please select: Industrial Trainee? (Yes or No)';
        }
        if (!listedCompanyWork) {
          newErrors.listedCompanyWork = 'Please select: Listed Company Work? (Yes or No)';
        }
        if (!big6Articleship) {
          newErrors.big6Articleship = 'Please select Yes or No: Have you completed your articleship from any of the Big 6 Audit Firms?';
        }
        if (selectedNatureOfWork.length === 0) {
          newErrors.natureOfWork = 'Please select at least one Nature of Work.';
        } else if (selectedNatureOfWork.includes('Other') && !otherNatureOfWork.trim()) {
          newErrors.otherNatureOfWork = 'Please specify your other Nature of Work.';
        }
        if (!caFinal.percentage || !caFinal.percentage.trim()) {
          newErrors.caFinalPercentage = 'Please fill this field: CA Final Percentage (%)';
        } else {
          const pct = parseFloat(caFinal.percentage);
          if (isNaN(pct) || pct < 50 || pct > 100) {
            newErrors.caFinalPercentage = 'CA Final Percentage must be between 50% and 100%';
          }
        }
      }

      if (!cgpaPercentage || !cgpaPercentage.trim()) {
        newErrors.cgpaPercentage = 'Please fill this field: CGPA / Percentage';
      }

      // Validate Academic Qualifications (10th, 12th & Graduation)
      if (!class10Percentage || !class10Percentage.trim()) {
        newErrors.class10Percentage = 'Please fill this field: Class 10th Percentage (%)';
      } else {
        const p10 = parseFloat(class10Percentage);
        if (isNaN(p10) || p10 < 30 || p10 > 100) {
          newErrors.class10Percentage = 'Class 10th Percentage must be between 30% and 100%';
        }
      }
      if (!class10Year) {
        newErrors.class10Year = 'Please select Class 10th Passing Year';
      }

      if (!class12Percentage || !class12Percentage.trim()) {
        newErrors.class12Percentage = 'Please fill this field: Class 12th Percentage (%)';
      } else {
        const p12 = parseFloat(class12Percentage);
        if (isNaN(p12) || p12 < 30 || p12 > 100) {
          newErrors.class12Percentage = 'Class 12th Percentage must be between 30% and 100%';
        }
      }
      if (!class12Year) {
        newErrors.class12Year = 'Please select Class 12th Passing Year';
      } else if (class10Year && parseInt(class12Year, 10) < parseInt(class10Year, 10)) {
        newErrors.class12Year = `Class 12th Passing Year cannot be earlier than Class 10th Year (${class10Year})`;
      }

      // Graduation Validation
      if (graduationStatus === 'Completed') {
        if (!graduationCollege.trim()) {
          newErrors.graduationCollege = 'Please enter your College / University Name';
        }
        if (!graduationYear) {
          newErrors.graduationYear = 'Please select Graduation Completion Year';
        } else if (class12Year && parseInt(graduationYear, 10) < parseInt(class12Year, 10)) {
          newErrors.graduationYear = `Graduation Year cannot be earlier than Class 12th Year (${class12Year})`;
        }
        if (!graduationPercentage.trim()) {
          newErrors.graduationPercentage = 'Please enter Graduation Percentage or CGPA';
        }
        if (graduationDegree === 'Other' && !graduationCustomDegree.trim()) {
          newErrors.graduationCustomDegree = 'Please specify your Degree / Course';
        }
      } else if (graduationStatus === 'Pursuing') {
        if (!graduationCollege.trim()) {
          newErrors.graduationCollege = 'Please enter your College / University Name';
        }
        if (graduationDegree === 'Other' && !graduationCustomDegree.trim()) {
          newErrors.graduationCustomDegree = 'Please specify your Degree / Course';
        }
      }
      // If graduationStatus === 'Not Pursuing', no graduation validations needed!

      // Validate CA Intermediate
      if (!caInter.group1Attempts) newErrors.caInterGroup1Attempts = 'Please select CA Inter Group 1 Attempts';
      if (!caInter.group1Month) newErrors.caInterGroup1Month = 'Please select CA Inter Group 1 Month';
      if (!caInter.group1Year) newErrors.caInterGroup1Year = 'Please select CA Inter Group 1 Year';
      if (!caInter.bothGroups1stAttempt) {
        if (!caInter.group2Attempts) newErrors.caInterGroup2Attempts = 'Please select CA Inter Group 2 Attempts';
        if (!caInter.group2Month) newErrors.caInterGroup2Month = 'Please select CA Inter Group 2 Month';
        if (!caInter.group2Year) newErrors.caInterGroup2Year = 'Please select CA Inter Group 2 Year';
        if (!caInter.completionSessionMonth) newErrors.caInterCompletionSessionMonth = 'Please select CA Inter Completion Session Month';
        if (!caInter.completionSessionYear) newErrors.caInterCompletionSessionYear = 'Please select CA Inter Completion Session Year';
      }
      if (!caInter.ranker) newErrors.caInterRanker = 'Please select CA Inter Ranker option';

      // Validate CA Final
      if (!caFinal.group1Attempts) newErrors.caFinalGroup1Attempts = 'Please select CA Final Group 1 Attempts';
      if (!caFinal.group1Month) newErrors.caFinalGroup1Month = 'Please select CA Final Group 1 Month';
      if (!caFinal.group1Year) newErrors.caFinalGroup1Year = 'Please select CA Final Group 1 Year';
      if (!caFinal.bothGroups1stAttempt) {
        if (!caFinal.group2Attempts) newErrors.caFinalGroup2Attempts = 'Please select CA Final Group 2 Attempts';
        if (!caFinal.group2Month) newErrors.caFinalGroup2Month = 'Please select CA Final Group 2 Month';
        if (!caFinal.group2Year) newErrors.caFinalGroup2Year = 'Please select CA Final Group 2 Year';
        if (!caFinal.completionSessionMonth) newErrors.caFinalCompletionSessionMonth = 'Please select CA Final Completion Session Month';
        if (!caFinal.completionSessionYear) newErrors.caFinalCompletionSessionYear = 'Please select CA Final Completion Session Year';
      }
      if (!caFinal.ranker) newErrors.caFinalRanker = 'Please select CA Final Ranker option';

      if (!resumeFile) {
        newErrors.resumeFile = 'Please fill this field: Upload Resume / CV (PDF or DOCX)';
      }
    } else {
      const effectiveCity = currentCity === 'Other' ? customCityInput.trim() : currentCity.trim();
      if (!effectiveCity) {
        newErrors.currentCity = 'Please fill this field: Current Location';
      }
    }

    // 1. FAST SYNCHRONOUS VALIDATION (0ms response on button click!)
    if (Object.keys(newErrors).length > 0) {
      setFieldErrors(newErrors);
      const firstErrorMsg = Object.values(newErrors)[0];
      setFormError('Please fill in all required fields highlighted below before submitting.');
      toast.error(firstErrorMsg || 'Please complete all mandatory fields.');

      const targetKey = Object.keys(newErrors)[0];
      const el = document.getElementById(targetKey) || document.querySelector(`[name="${targetKey}"]`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        (el as HTMLElement).focus?.();
      }
      return;
    }

    // 2. ONLY IF ALL SYNCHRONOUS FIELDS ARE VALID, check uniqueness in parallel
    setIsSubmitting(true);
    const asyncErrors: { [key: string]: string } = {};

    try {
      const [emailTaken, phoneError] = await Promise.all([
        (trimmedEmail && emailRegex.test(trimmedEmail))
          ? emailExists(trimmedEmail).catch(() => false)
          : Promise.resolve(null),
        (role === 'candidate' && phone.replace(/\D/g, '').length === 10)
          ? checkPhoneUnique(phone).catch(() => null)
          : Promise.resolve(null),
      ]);

      if (emailTaken) {
        asyncErrors.email = 'This email is already registered. Please enter a different email address.';
      }
      if (phoneError) {
        asyncErrors.phone = phoneError;
      }
    } catch (err) {
      console.error('Error checking uniqueness:', err);
    }

    if (Object.keys(asyncErrors).length > 0) {
      setFieldErrors(prev => ({ ...prev, ...asyncErrors }));
      const hasDuplicateError = Object.values(asyncErrors).find(msg => msg.toLowerCase().includes('already registered'));
      const firstErrorMsg = hasDuplicateError || Object.values(asyncErrors)[0];
      setFormError(hasDuplicateError || 'Please fix the highlighted issue.');
      toast.error(firstErrorMsg);

      const targetKey = asyncErrors.email ? 'email' : 'phone';
      const el = document.getElementById(targetKey) || document.querySelector(`[name="${targetKey}"]`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        (el as HTMLElement).focus?.();
      }
      setIsSubmitting(false);
      return;
    }

    setFieldErrors({});
    let uploadedResumeUrl = uploadedResume.current?.file === resumeFile ? uploadedResume.current?.url || '' : '';

    if (!uploadedResumeUrl && role === 'candidate' && resumeFile && pendingResume.current?.file === resumeFile) {
      uploadedResumeUrl = (await pendingResume.current.result.catch(() => null))?.resumeUrl || '';
    }

    if (!uploadedResumeUrl && role === 'candidate' && resumeFile) {
      setIsUploading(true);
      const formData = new FormData();
      formData.append('resume', resumeFile);
      try {
        const res = await api.post('/upload', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        uploadedResumeUrl = res.data.url;
        uploadedResume.current = { file: resumeFile, url: uploadedResumeUrl };
      } catch (error) {
        setFormError('Failed to upload resume. Please try again.');
        toast.error('Failed to upload resume. Please try again.');
        setIsUploading(false);
        setIsSubmitting(false);
        return;
      }
      setIsUploading(false);
    }

    const userData = {
      firstName,
      lastName,
      email,
      password,
      role,
      linkedinUrl: linkedinUrl.trim(),
      cgpaPercentage: cgpaPercentage.trim(),
      ...(role === 'candidate' && {
        phone,
        currentCity: (currentCity === 'Other' ? customCityInput.trim() : currentCity.trim()),
        dateOfBirth,
        isFresherCA: workStatus === 'fresher',
        isExperienced: workStatus === 'experienced',
        resumeUrl: uploadedResumeUrl,
        cgpaPercentage: cgpaPercentage.trim(),
        articleships: workStatus === 'fresher' ? articleships.map(a => ({
          type: a.type === 'Other' && a.customType ? a.customType.trim() : a.type,
          firmName: a.firmName === 'Other' && a.customFirmName ? a.customFirmName.trim() : a.firmName.trim(),
          city: a.city.trim(),
          noOfPartners: a.noOfPartners,
          noOfMonths: a.noOfMonths,
        })).filter(a => a.firmName || a.city) : [],
        articleshipCompletionDate: workStatus === 'fresher' ? `${articleshipCompletionMonth} ${articleshipCompletionYear}` : '',
        natureOfWork: workStatus === 'fresher' ? (
          selectedNatureOfWork.concat(selectedNatureOfWork.includes('Other') && otherNatureOfWork.trim() ? [otherNatureOfWork.trim()] : []).filter(w => w !== 'Other').join(', ')
        ) : '',
        gmcsCompleted: workStatus === 'fresher' ? gmcsCompleted : '',
        industrialTrainee: workStatus === 'fresher' ? industrialTrainee : '',
        listedCompanyWork: workStatus === 'fresher' ? listedCompanyWork : '',
        big6Articleship,
        experienceInfo: workStatus === 'experienced' ? {
          isExperienced: true,
          experienceYears: experienceYears || '1-2 Years',
          currentCompanyName: currentCompanyName.trim(),
          currentDesignation: currentDesignation.trim(),
          currentCTC: currentCTC.trim(),
          expectedCTC: expectedCTC.trim(),
          noticePeriod: noticePeriod.trim(),
          workProfile: workProfile.trim(),
          caFinalCompletionYear: caFinalCompletionYear || '',
        } : {
          isExperienced: false,
          experienceYears: 'Fresher',
          currentCompanyName: '',
          currentDesignation: '',
          currentCTC: '',
          expectedCTC: '',
          noticePeriod: '',
          workProfile: '',
          caFinalCompletionYear: caFinalCompletionYear || '',
        },
        caInter: {
          bothGroups1stAttempt: caInter.bothGroups1stAttempt,
          group1Attempts: caInter.group1Attempts || '1',
          group1Month: caInter.group1Month || 'May',
          group1Year: caInter.group1Year || '2020',
          group2Attempts: caInter.group2Attempts || '1',
          group2Month: caInter.group2Month || 'May',
          group2Year: caInter.group2Year || '2020',
          ranker: (caInter.ranker === 'No' || !caInter.ranker) ? 'No Rank' : caInter.ranker,
          completionSessionMonth: caInter.completionSessionMonth || 'May',
          completionSessionYear: caInter.completionSessionYear || '2020',
        },
        caFinal: {
          bothGroups1stAttempt: caFinal.bothGroups1stAttempt,
          group1Attempts: caFinal.group1Attempts || '1',
          group1Month: caFinal.group1Month || 'May',
          group1Year: caFinal.group1Year || '2023',
          group2Attempts: caFinal.group2Attempts || '1',
          group2Month: caFinal.group2Month || 'May',
          group2Year: caFinal.group2Year || '2023',
          ranker: (caFinal.ranker === 'No' || !caFinal.ranker) ? 'No Rank' : caFinal.ranker,
          completionSessionMonth: caFinal.completionSessionMonth || 'May',
          completionSessionYear: caFinalCompletionYear || caFinal.completionSessionYear || '2023',
          percentage: caFinal.percentage ? String(caFinal.percentage).trim() : '',
          cgpaPercentage: cgpaPercentage.trim(),
        },
        qualifications: {
          graduation: {
            completed: graduationStatus,
            degree: graduationDegree === 'Other' ? graduationCustomDegree.trim() : graduationDegree,
            courseName: graduationDegree === 'Other' ? graduationCustomDegree.trim() : graduationDegree,
            college: (graduationCollege === 'Other' && graduationCustomCollege.trim())
              ? graduationCustomCollege.trim()
              : graduationCollege.trim(),
            customCollege: graduationCustomCollege.trim(),
            percentage: graduationStatus === 'Not Pursuing' ? '' : graduationPercentage.trim(),
            yearOfCompletion: graduationStatus === 'Not Pursuing' ? '' : graduationYear,
            type: graduationType,
          },
          class12: {
            percentage: class12Percentage.trim(),
            year: class12Year,
            board: class12Board,
          },
          class10: {
            percentage: class10Percentage.trim(),
            year: class10Year,
            board: class10Board,
          },
        },
      }),
    };

    try {
      const resultAction = await dispatch(register(userData));
      setIsSubmitting(false);
      if (register.rejected.match(resultAction)) {
        const err = (resultAction.payload as string) || 'Registration failed. Please check your details.';
        // Immediately reset redux auth state so registration errors NEVER leak to /login page
        dispatch(reset());

        const lowerErr = err.toLowerCase();
        if (lowerErr.includes('email') || lowerErr.includes('already registered')) {
          const msg = `This email is already registered. Please enter a different email address.`;
          setFieldErrors(prev => ({ ...prev, email: msg }));
          setFormError(msg);
          toast.error(msg, { duration: 6000 });
          const el = document.getElementById('email');
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'center' });
            (el as HTMLElement).focus?.();
          }
        } else if (lowerErr.includes('phone') || lowerErr.includes('mobile')) {
          const msg = `This mobile number is already registered. Please use a different number.`;
          setFieldErrors(prev => ({ ...prev, phone: msg }));
          setFormError(msg);
          toast.error(msg, { duration: 6000 });
          const el = document.getElementById('phone');
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'center' });
            (el as HTMLElement).focus?.();
          }
        } else {
          setFormError(err);
          toast.error(err, { duration: 6000 });
        }
        return;
      }
    } catch (submitErr) {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/25 to-slate-100 flex flex-col justify-between pt-20 sm:pt-24 pb-10 px-2 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto w-full pt-2 pb-6">
        <div className="bg-white rounded-2xl sm:rounded-3xl shadow-xl shadow-slate-200/60 border border-slate-100 p-3.5 sm:p-9">
          
          {/* Header */}
          <div className="text-center mb-5 sm:mb-6">
            <h1 className="text-xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              {role === 'candidate' ? 'CA Professional Registration Form' : 'Create Employer Account'}
            </h1>
            <p className="mt-1.5 text-xs sm:text-sm text-slate-500">
              {role === 'candidate'
                ? 'Join Fast Careers - Direct interviews for Qualified CAs & Finance professionals'
                : 'Hire top-tier Chartered Accountants & Finance leadership talent'}
            </p>
          </div>

          {/* Role Switcher Tabs */}
          
              {/* Option to switch to CA Industrial Training */}
              {role === 'candidate' && (
                <div className="mb-4 sm:mb-5 p-3 sm:p-3.5 bg-gradient-to-r from-amber-500/10 via-orange-500/10 to-amber-500/10 border border-amber-300/80 rounded-xl sm:rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 sm:gap-3 shadow-2xs">
                  <div className="flex items-center gap-2.5 sm:gap-3">
                    <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                      <GraduationCap size={16} />
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                        <span className="text-xs font-bold text-slate-900">Looking for CA Industrial Training?</span>
                        <span className="text-[9px] font-black bg-amber-100 text-amber-800 border border-amber-300 px-1.5 py-0.5 rounded-full uppercase">ICAI Norms</span>
                      </div>
                      <p className="text-[10.5px] sm:text-[11px] text-slate-600 mt-0.5">
                        For CA Inter students wanting 9–18 months training at Big 4s & Top Corporates
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIndustrialModalOpen(true)}
                    className="w-full sm:w-auto justify-center shrink-0 px-3.5 py-2 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white rounded-xl text-xs font-bold shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>Fill Industrial Training Form</span>
                    <ArrowRight size={13} />
                  </button>
                </div>
              )}

              {/* Resume 1-Click Auto-Fill Scanner Box (Candidate Mode) */}
              {role === 'candidate' && (
                <div className="mb-4 sm:mb-5">
                  <div
                    onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
                    onDragLeave={() => setIsDragOver(false)}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                    className={`relative border-2 border-dashed rounded-xl sm:rounded-2xl p-3 sm:p-4 text-center cursor-pointer transition-all ${
                      isScanningResume
                        ? 'border-blue-500 bg-blue-50/60 ring-2 ring-blue-500/20'
                        : isDragOver
                        ? 'border-blue-500 bg-blue-50/80 shadow-md scale-[1.01]'
                        : resumeFile
                        ? 'border-emerald-400 bg-emerald-50/40'
                        : 'border-blue-200 hover:border-blue-400 bg-gradient-to-r from-blue-50/50 via-indigo-50/30 to-blue-50/50 hover:bg-blue-50/70 shadow-2xs'
                    }`}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".pdf,.docx,.doc"
                      className="hidden"
                      onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                          processResumeFile(e.target.files[0]);
                        }
                      }}
                    />

                    {isScanningResume ? (
                      <div className="flex flex-col items-center justify-center py-2 space-y-2">
                        <div className="w-8 h-8 border-3 border-blue-600 border-t-transparent rounded-full animate-spin" />
                        <div className="text-xs font-bold text-blue-900">
                          Scanning resume & auto-filling form details...
                        </div>
                        <div className="text-[11px] text-blue-600">
                          Extracting Name, Email, Phone, City, LinkedIn & Experience
                        </div>
                      </div>
                    ) : resumeFile ? (
                      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-left">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                            <CheckCircle2 size={22} />
                          </div>
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5 truncate">
                              <span>Resume Auto-Filled:</span>
                              <span className="text-emerald-700 font-semibold truncate">{resumeFile.name}</span>
                            </div>
                            <div className="text-[11px] text-slate-500 mt-0.5">
                              {scannedFields.length > 0
                                ? `✓ Extracted: ${scannedFields.join(', ')}`
                                : resumeFile.size < 1024 * 1024
                                ? `${Math.max(1, Math.round(resumeFile.size / 1024))} KB • Ready to verify`
                                : `${(resumeFile.size / (1024 * 1024)).toFixed(2)} MB • Ready to verify`}
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            fileInputRef.current?.click();
                          }}
                          className="px-3 py-1.5 bg-white border border-slate-200 hover:border-slate-300 text-slate-700 rounded-lg text-xs font-semibold shadow-2xs transition-colors shrink-0 cursor-pointer"
                        >
                          Change CV
                        </button>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center space-y-1.5 py-1">
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-100/80 text-blue-800 text-[10.5px] font-bold">
                          <Sparkles size={12} className="text-blue-600" />
                          <span>Auto-Fill Form in 1-Click</span>
                        </div>
                        <div className="text-xs sm:text-sm font-bold text-slate-900 flex items-center gap-1.5">
                          <UploadCloud size={18} className="text-blue-600" />
                          <span>Upload Resume to Auto-Fill Registration</span>
                        </div>
                        <p className="text-[11px] text-slate-500 max-w-md">
                          Drop your PDF or DOCX file here. We'll automatically scan and fill your Name, Contact, City & LinkedIn details.
                        </p>
                        <div className="pt-0.5">
                          <span className="inline-block px-3 py-1 bg-white border border-blue-200 hover:border-blue-400 text-blue-700 font-semibold text-xs rounded-lg shadow-2xs transition-all">
                            Browse CV
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Registration Form */}
              <form className="space-y-4" onSubmit={handleSubmit} noValidate>
                
                {formError && (
                  <div className="p-3.5 bg-rose-50 border border-rose-200/90 rounded-2xl flex items-start gap-3 text-rose-800 text-sm shadow-2xs animate-in fade-in slide-in-from-top-2 duration-200">
                    <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <div className="font-bold text-rose-900 text-xs uppercase tracking-wider">Registration Issue</div>
                      <div className="text-xs sm:text-sm text-rose-700 mt-0.5 font-medium">{formError}</div>
                    </div>
                  </div>
                )}
                
                {/* Name row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label htmlFor="firstName" className="block text-xs font-semibold text-slate-700 mb-1.5">First Name *</label>
                    <input
                      type="text"
                      id="firstName"
                      name="firstName"
                      autoComplete="given-name"
                      required
                      value={firstName}
                      onChange={(e) => {
                        setFirstName(e.target.value);
                        if (fieldErrors.firstName) setFieldErrors(prev => ({ ...prev, firstName: '' }));
                      }}
                      onBlur={() => {
                        if (!firstName.trim()) {
                          setFieldErrors(prev => ({ ...prev, firstName: 'Please fill this field: First Name' }));
                        }
                      }}
                      placeholder="e.g. Rahul"
                      className={`w-full px-3.5 py-2.5 border rounded-xl text-sm focus:outline-none transition-all ${
                        fieldErrors.firstName
                          ? 'border-rose-500 ring-2 ring-rose-500/20 bg-rose-50/20 focus:border-rose-600'
                          : 'border-slate-200 focus:ring-2 focus:ring-primary/20 focus:border-primary'
                      }`}
                    />
                    {fieldErrors.firstName && (
                      <p className="mt-1 text-xs font-semibold text-rose-600 flex items-center gap-1 animate-in fade-in slide-in-from-top-1">
                        <AlertCircle size={13} className="shrink-0 text-rose-600" />
                        <span>{fieldErrors.firstName}</span>
                      </p>
                    )}
                  </div>
                  <div>
                    <label htmlFor="lastName" className="block text-xs font-semibold text-slate-700 mb-1.5">Last Name *</label>
                    <input
                      type="text"
                      id="lastName"
                      name="lastName"
                      autoComplete="family-name"
                      required
                      value={lastName}
                      onChange={(e) => {
                        setLastName(e.target.value);
                        if (fieldErrors.lastName) setFieldErrors(prev => ({ ...prev, lastName: '' }));
                      }}
                      onBlur={() => {
                        if (!lastName.trim()) {
                          setFieldErrors(prev => ({ ...prev, lastName: 'Please fill this field: Last Name' }));
                        }
                      }}
                      placeholder="e.g. Verma"
                      className={`w-full px-3.5 py-2.5 border rounded-xl text-sm focus:outline-none transition-all ${
                        fieldErrors.lastName
                          ? 'border-rose-500 ring-2 ring-rose-500/20 bg-rose-50/20 focus:border-rose-600'
                          : 'border-slate-200 focus:ring-2 focus:ring-primary/20 focus:border-primary'
                      }`}
                    />
                    {fieldErrors.lastName && (
                      <p className="mt-1 text-xs font-semibold text-rose-600 flex items-center gap-1 animate-in fade-in slide-in-from-top-1">
                        <AlertCircle size={13} className="shrink-0 text-rose-600" />
                        <span>{fieldErrors.lastName}</span>
                      </p>
                    )}
                  </div>
                </div>

                {/* Email and Mobile row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label htmlFor="email" className="block text-xs font-semibold text-slate-700 mb-1.5">Work / Personal Email *</label>
                    <div className="relative">
                      <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        type="email"
                        id="email"
                        name="email"
                        autoComplete="username email"
                        required
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (fieldErrors.email) setFieldErrors(prev => ({ ...prev, email: '' }));
                        }}
                        onBlur={() => checkEmailUnique(email)}
                        placeholder="rahul@ca.org.in"
                        className={`w-full pl-9 pr-8 py-2.5 border rounded-xl text-sm focus:outline-none transition-all ${
                          fieldErrors.email
                            ? 'border-rose-500 ring-2 ring-rose-500/20 bg-rose-50/20 focus:border-rose-600'
                            : 'border-slate-200 focus:ring-2 focus:ring-primary/20 focus:border-primary'
                        }`}
                      />
                      {isCheckingEmail && (
                        <div className="absolute right-3 top-1/2 -translate-y-1/2">
                          <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                        </div>
                      )}
                    </div>
                    {fieldErrors.email ? (
                      <p className="mt-1 text-xs font-semibold text-rose-600 flex items-center gap-1 animate-in fade-in slide-in-from-top-1">
                        <AlertCircle size={13} className="shrink-0 text-rose-600" />
                        <span>{fieldErrors.email}</span>
                      </p>
                    ) : (
                      <p className="mt-1 text-[11px] text-slate-400">Must be a unique, active email address.</p>
                    )}
                  </div>

                  <div>
                    <div className="mb-1.5 flex items-center justify-between">
                      <label htmlFor="phone" className="block text-xs font-semibold text-slate-700">Mobile Number *</label>
                      {isCheckingPhone && <span className="text-[11px] text-slate-400">Checking number...</span>}
                    </div>
                    <div className="flex">
                      <span className="inline-flex items-center px-3 rounded-l-xl border border-r-0 border-slate-200 bg-slate-50 text-slate-600 text-xs font-semibold">
                        +91
                      </span>
                      <input
                        type="tel"
                        id="phone"
                        name="phone"
                        autoComplete="tel"
                        required={role === 'candidate'}
                        value={phone}
                        onChange={(e) => {
                          setPhone(e.target.value.replace(/\D/g, ''));
                          if (fieldErrors.phone) setFieldErrors(prev => ({ ...prev, phone: '' }));
                        }}
                        onBlur={() => {
                          const clean = phone.replace(/\D/g, '');
                          if (!clean) {
                            setFieldErrors(prev => ({ ...prev, phone: 'Please fill this field: Mobile Number' }));
                          } else if (clean.length !== 10) {
                            setFieldErrors(prev => ({ ...prev, phone: 'Please enter a valid 10-digit mobile number.' }));
                          } else if (role === 'candidate') {
                            void checkPhoneUnique(clean);
                          }
                        }}
                        placeholder="98765 43210"
                        maxLength={10}
                        className={`w-full px-3.5 py-2.5 border rounded-r-xl text-sm focus:outline-none transition-all ${
                          fieldErrors.phone
                            ? 'border-rose-500 ring-2 ring-rose-500/20 bg-rose-50/20 focus:border-rose-600'
                            : 'border-slate-200 focus:ring-2 focus:ring-primary/20 focus:border-primary'
                        }`}
                      />
                    </div>
                    {fieldErrors.phone && (
                      <p className="mt-1 text-xs font-semibold text-rose-600 flex items-center gap-1 animate-in fade-in slide-in-from-top-1">
                        <AlertCircle size={13} className="shrink-0 text-rose-600" />
                        <span>{fieldErrors.phone}</span>
                      </p>
                    )}
                  </div>
                </div>

                {/* Password and DOB / Location row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label htmlFor="password" className="block text-xs font-semibold text-slate-700 mb-1.5">Create Password *</label>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        id="password"
                        name="password"
                        autoComplete="new-password"
                        required
                        value={password}
                        onChange={(e) => {
                          setPassword(e.target.value);
                          if (fieldErrors.password) setFieldErrors(prev => ({ ...prev, password: '' }));
                        }}
                        onBlur={() => {
                          if (!password) {
                            setFieldErrors(prev => ({ ...prev, password: 'Please fill this field: Create Password' }));
                          } else if (password.length < 4) {
                            setFieldErrors(prev => ({ ...prev, password: 'Password must be at least 4 digits / characters.' }));
                          }
                        }}
                        placeholder="Min. 4 digits"
                        minLength={4}
                        className={`w-full pl-3.5 pr-9 py-2.5 border rounded-xl text-sm focus:outline-none transition-all ${
                          fieldErrors.password
                            ? 'border-rose-500 ring-2 ring-rose-500/20 bg-rose-50/20 focus:border-rose-600'
                            : 'border-slate-200 focus:ring-2 focus:ring-primary/20 focus:border-primary'
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(p => !p)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5"
                      >
                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                    {fieldErrors.password && (
                      <p className="mt-1 text-xs font-semibold text-rose-600 flex items-center gap-1 animate-in fade-in slide-in-from-top-1">
                        <AlertCircle size={13} className="shrink-0 text-rose-600" />
                        <span>{fieldErrors.password}</span>
                      </p>
                    )}
                  </div>

                  {role === 'candidate' ? (
                    <div id="dateOfBirth">
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Date of Birth <span className="text-red-500">*</span>
                      </label>

                      {/* 3 Dropdowns: Day, Month, Year */}
                      <div className="grid grid-cols-3 gap-2">
                        <div>
                          <label className="block text-[10.5px] font-semibold text-slate-500 mb-1">Day *</label>
                          <select
                            id="dobDay"
                            value={dobDay}
                            onChange={(e) => handleDobPartChange('day', e.target.value)}
                            onBlur={() => {
                              if (!dateOfBirth) {
                                setFieldErrors(prev => ({ ...prev, dateOfBirth: 'Please fill this field: Date of Birth' }));
                              }
                            }}
                            className={`w-full px-2.5 py-2 text-xs sm:text-sm border rounded-xl font-medium bg-white cursor-pointer transition-all ${
                              fieldErrors.dateOfBirth
                                ? 'border-rose-500 ring-2 ring-rose-500/20 bg-rose-50/20'
                                : 'border-slate-200 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500'
                            }`}
                          >
                            <option value="">Day</option>
                            {DOB_DAYS.map(d => (
                              <option key={d} value={d}>{d}</option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-[10.5px] font-semibold text-slate-500 mb-1">Month *</label>
                          <select
                            id="dobMonth"
                            value={dobMonth}
                            onChange={(e) => handleDobPartChange('month', e.target.value)}
                            onBlur={() => {
                              if (!dateOfBirth) {
                                setFieldErrors(prev => ({ ...prev, dateOfBirth: 'Please fill this field: Date of Birth' }));
                              }
                            }}
                            className={`w-full px-2.5 py-2 text-xs sm:text-sm border rounded-xl font-medium bg-white cursor-pointer transition-all ${
                              fieldErrors.dateOfBirth
                                ? 'border-rose-500 ring-2 ring-rose-500/20 bg-rose-50/20'
                                : 'border-slate-200 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500'
                            }`}
                          >
                            <option value="">Month</option>
                            {DOB_MONTHS.map(m => (
                              <option key={m.value} value={m.value}>{m.label}</option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-[10.5px] font-semibold text-slate-500 mb-1">Year *</label>
                          <select
                            id="dobYear"
                            value={dobYear}
                            onChange={(e) => handleDobPartChange('year', e.target.value)}
                            onBlur={() => {
                              if (!dateOfBirth) {
                                setFieldErrors(prev => ({ ...prev, dateOfBirth: 'Please fill this field: Date of Birth' }));
                              }
                            }}
                            className={`w-full px-2.5 py-2 text-xs sm:text-sm border rounded-xl font-medium bg-white cursor-pointer transition-all ${
                              fieldErrors.dateOfBirth
                                ? 'border-rose-500 ring-2 ring-rose-500/20 bg-rose-50/20'
                                : 'border-slate-200 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500'
                            }`}
                          >
                            <option value="">Year</option>
                            {DOB_YEARS.map(y => (
                              <option key={y} value={y}>{y}</option>
                            ))}
                          </select>
                        </div>
                      </div>

                      {dateOfBirth && dobDay && dobMonth && dobYear && (
                        <div className="mt-1.5 flex items-center justify-between text-[11px] text-emerald-700 bg-emerald-50/80 px-2.5 py-1 rounded-lg border border-emerald-200/60 font-semibold">
                          <span className="flex items-center gap-1.5">
                            <CheckCircle2 size={13} className="text-emerald-600 shrink-0" />
                            <span>Selected DOB: {dobDay}/{dobMonth}/{dobYear}</span>
                          </span>
                          <span className="text-slate-500 text-[10px] font-normal">
                            Age: ~{new Date().getFullYear() - parseInt(dobYear, 10)} yrs
                          </span>
                        </div>
                      )}

                      {fieldErrors.dateOfBirth && (
                        <p className="mt-1 text-xs font-semibold text-rose-600 flex items-center gap-1 animate-in fade-in slide-in-from-top-1">
                          <AlertCircle size={13} className="shrink-0 text-rose-600" />
                          <span>{fieldErrors.dateOfBirth}</span>
                        </p>
                      )}
                    </div>
                  ) : (
                    /* Searchable City Location for Employer */
                    <div className="relative" ref={cityDropdownRef}>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Current Location *
                      </label>
                      <div
                        id="employerCurrentCity"
                        onClick={() => {
                          setCityDropdownOpen(prev => !prev);
                          setTimeout(() => cityInputRef.current?.focus(), 100);
                        }}
                        className={`w-full px-3.5 py-2.5 border rounded-xl flex items-center justify-between cursor-pointer bg-white transition-all shadow-2xs ${
                          fieldErrors.currentCity
                            ? 'border-rose-500 ring-2 ring-rose-500/20 bg-rose-50/20'
                            : cityDropdownOpen
                            ? 'border-primary ring-2 ring-primary/20'
                            : 'border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-center gap-2 flex-1 min-w-0">
                          <MapPin size={16} className={currentCity ? 'text-primary shrink-0' : 'text-slate-400 shrink-0'} />
                          <span className={`block truncate text-sm ${currentCity ? 'font-medium text-slate-900' : 'text-slate-400'}`}>
                            {currentCity || 'Select Primary City'}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 ml-1.5">
                          {currentCity && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setCurrentCity('');
                                setCitySearchQuery('');
                              }}
                              className="p-1 hover:bg-slate-100 rounded-full text-slate-400 hover:text-slate-600 transition-colors"
                              title="Clear city"
                            >
                              <X size={13} />
                            </button>
                          )}
                          <ChevronDown size={16} className={`text-slate-400 transition-transform duration-200 ${cityDropdownOpen ? 'rotate-180 text-primary' : ''}`} />
                        </div>
                      </div>
                      {fieldErrors.currentCity && (
                        <p className="mt-1 text-xs font-semibold text-rose-600 flex items-center gap-1 animate-in fade-in slide-in-from-top-1">
                          <AlertCircle size={13} className="shrink-0 text-rose-600" />
                          <span>{fieldErrors.currentCity}</span>
                        </p>
                      )}
                      <input
                        type="text"
                        tabIndex={-1}
                        value={currentCity}
                        onChange={() => {}}
                        className="opacity-0 absolute inset-x-0 bottom-0 h-0 pointer-events-none"
                      />
                      {currentCity === 'Other' && (
                        <div className="mt-2 animate-in fade-in">
                          <input
                            type="text"
                            value={customCityInput}
                            onChange={(e) => {
                              setCustomCityInput(e.target.value);
                              if (fieldErrors.currentCity) setFieldErrors(prev => ({ ...prev, currentCity: '' }));
                            }}
                            placeholder="Please enter your city name"
                            className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary bg-white font-medium"
                          />
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Candidate Location & LinkedIn row */}
                {role === 'candidate' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {/* Searchable City Location */}
                    <div className="relative" ref={cityDropdownRef}>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Current Location <span className="text-red-500">*</span>
                      </label>

                      {/* Trigger Box */}
                      <div
                        id="currentCity"
                        onClick={() => {
                          setCityDropdownOpen(prev => !prev);
                          setTimeout(() => cityInputRef.current?.focus(), 100);
                        }}
                        className={`w-full px-3.5 py-2.5 border rounded-xl flex items-center justify-between cursor-pointer bg-white transition-all shadow-2xs ${
                          fieldErrors.currentCity
                            ? 'border-rose-500 ring-2 ring-rose-500/20 bg-rose-50/20'
                            : cityDropdownOpen
                            ? 'border-primary ring-2 ring-primary/20'
                            : 'border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-center gap-2 flex-1 min-w-0">
                          <MapPin size={16} className={currentCity ? 'text-primary shrink-0' : 'text-slate-400 shrink-0'} />
                          <span className={`block truncate text-sm ${currentCity ? 'font-medium text-slate-900' : 'text-slate-400'}`}>
                            {currentCity || 'Select Primary City'}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 ml-1.5">
                          {currentCity && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setCurrentCity('');
                                setCitySearchQuery('');
                              }}
                              className="p-1 hover:bg-slate-100 rounded-full text-slate-400 hover:text-slate-600 transition-colors"
                              title="Clear city"
                            >
                              <X size={13} />
                            </button>
                          )}
                          <ChevronDown size={16} className={`text-slate-400 transition-transform duration-200 ${cityDropdownOpen ? 'rotate-180 text-primary' : ''}`} />
                        </div>
                      </div>

                      {fieldErrors.currentCity && (
                        <p className="mt-1 text-xs font-semibold text-rose-600 flex items-center gap-1 animate-in fade-in slide-in-from-top-1">
                          <AlertCircle size={13} className="shrink-0 text-rose-600" />
                          <span>{fieldErrors.currentCity}</span>
                        </p>
                      )}

                      {/* Hidden input for HTML5 form validation */}
                      <input
                        type="text"
                        tabIndex={-1}
                        value={currentCity}
                        required={role === 'candidate'}
                        onChange={() => {}}
                        className="opacity-0 absolute inset-x-0 bottom-0 h-0 pointer-events-none"
                      />

                      {/* Dropdown Menu */}
                      {cityDropdownOpen && (
                        <div className="absolute z-50 mt-1.5 w-full bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
                          <div className="p-2.5 border-b border-slate-100 bg-slate-50/80">
                            <div className="relative">
                              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                              <input
                                ref={cityInputRef}
                                type="text"
                                value={citySearchQuery}
                                onChange={(e) => setCitySearchQuery(e.target.value)}
                                placeholder="Type city (e.g. Pune, Jaipur...)"
                                className="w-full pl-8 pr-7 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                              />
                              {citySearchQuery && (
                                <button
                                  type="button"
                                  onClick={() => setCitySearchQuery('')}
                                  className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                                >
                                  <X size={13} />
                                </button>
                              )}
                            </div>
                          </div>

                          {!citySearchQuery.trim() && (
                            <div className="p-2.5 border-b border-slate-100 bg-white">
                              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                                Popular Cities
                              </div>
                              <div className="flex flex-wrap gap-1">
                                {POPULAR_CITIES.slice(0, 10).map(city => (
                                  <button
                                    key={city}
                                    type="button"
                                    onClick={() => {
                                      setCurrentCity(city);
                                      if (fieldErrors.currentCity) setFieldErrors(prev => ({ ...prev, currentCity: '' }));
                                      setCityDropdownOpen(false);
                                      setCitySearchQuery('');
                                    }}
                                    className={`px-2 py-0.5 text-[11px] rounded-md font-medium transition-all ${
                                      currentCity === city
                                        ? 'bg-primary text-white font-semibold'
                                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                                    }`}
                                  >
                                    {city}
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}

                          <div className="max-h-52 overflow-y-auto divide-y divide-slate-50">
                            <div className="px-3 py-1 bg-slate-50 text-[10px] font-bold text-slate-400 uppercase tracking-wider sticky top-0 z-10 flex justify-between items-center">
                              <span>{citySearchQuery.trim() ? `Search Results` : 'All Indian Cities (A-Z)'}</span>
                              <span className="text-[10px] text-slate-400 font-normal">
                                {filteredCities.length} cities
                              </span>
                            </div>

                            {filteredCities.length > 0 ? (
                              filteredCities.map(city => (
                                <button
                                  key={city}
                                  type="button"
                                  onClick={() => {
                                    setCurrentCity(city);
                                    if (fieldErrors.currentCity) setFieldErrors(prev => ({ ...prev, currentCity: '' }));
                                    setCityDropdownOpen(false);
                                    setCitySearchQuery('');
                                  }}
                                  className={`w-full px-3.5 py-2 text-left text-xs flex items-center justify-between hover:bg-blue-50/70 transition-colors ${
                                    currentCity === city ? 'bg-blue-50 font-semibold text-primary' : 'text-slate-700'
                                  }`}
                                >
                                  <div className="flex items-center gap-2">
                                    <MapPin size={13} className={currentCity === city ? 'text-primary' : 'text-slate-400'} />
                                    <span>{city}</span>
                                  </div>
                                  {currentCity === city && <Check size={14} className="text-primary" />}
                                </button>
                              ))
                            ) : (
                              <div className="p-3 text-center">
                                <p className="text-xs text-slate-500 mb-2">No cities found for "{citySearchQuery}"</p>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setCurrentCity(citySearchQuery.trim());
                                    if (fieldErrors.currentCity) setFieldErrors(prev => ({ ...prev, currentCity: '' }));
                                    setCityDropdownOpen(false);
                                    setCitySearchQuery('');
                                  }}
                                  className="px-3 py-1 text-xs font-semibold bg-blue-50 text-primary border border-primary/20 rounded-lg hover:bg-blue-100 transition-colors"
                                >
                                  Use "{citySearchQuery.trim()}" as city
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                      {currentCity === 'Other' && (
                        <div className="mt-2 animate-in fade-in">
                          <input
                            type="text"
                            value={customCityInput}
                            onChange={(e) => {
                              setCustomCityInput(e.target.value);
                              if (fieldErrors.currentCity) setFieldErrors(prev => ({ ...prev, currentCity: '' }));
                            }}
                            placeholder="Please enter your city name"
                            className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary bg-white font-medium"
                          />
                        </div>
                      )}
                    </div>

                    {/* LinkedIn Profile ID / URL */}
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label htmlFor="linkedinUrl" className="block text-xs font-semibold text-slate-700">
                          LinkedIn Profile URL <span className="text-slate-400 font-normal">(Optional)</span>
                        </label>
                        <span className="text-[10.5px] text-slate-400 font-medium">e.g. linkedin.com/in/username</span>
                      </div>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                          <svg className="w-4 h-4 fill-[#0077b5]" viewBox="0 0 24 24">
                            <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                          </svg>
                        </div>
                        <input
                          type="text"
                          id="linkedinUrl"
                          name="linkedinUrl"
                          value={linkedinUrl}
                          onChange={(e) => {
                            setLinkedinUrl(e.target.value);
                            if (fieldErrors.linkedinUrl) setFieldErrors(prev => ({ ...prev, linkedinUrl: '' }));
                          }}
                          placeholder="https://www.linkedin.com/in/your-profile"
                          className={`w-full pl-10 pr-3.5 py-2.5 border rounded-xl text-sm focus:outline-none transition-all ${
                            fieldErrors.linkedinUrl
                              ? 'border-rose-500 ring-2 ring-rose-500/20 bg-rose-50/20'
                              : 'border-slate-200 focus:ring-2 focus:ring-primary/20 focus:border-primary'
                          }`}
                        />
                      </div>
                      {fieldErrors.linkedinUrl && (
                        <p className="mt-1 text-xs font-semibold text-rose-600 flex items-center gap-1 animate-in fade-in slide-in-from-top-1">
                          <AlertCircle size={13} className="shrink-0 text-rose-600" />
                          <span>{fieldErrors.linkedinUrl}</span>
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {/* Candidate Career Stage & Resume Upload */}
                {role === 'candidate' && (
                  <>
                    {/* Academic Qualifications Card (10th, 12th & Graduation) - Now ABOVE Career Stage */}
                    <div id="academicQualifications" className="bg-slate-50/80 border border-slate-200/90 rounded-xl sm:rounded-2xl p-3 sm:p-5 space-y-3.5 sm:space-y-4">
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-slate-200/80 pb-3 gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <BookOpen className="w-5 h-5 text-blue-600 shrink-0" />
                            <h3 className="text-sm sm:text-base font-bold text-slate-900">
                              Academic Qualifications (10th, 12th & Graduation) <span className="text-red-500">*</span>
                            </h3>
                          </div>
                          <p className="text-[10.5px] sm:text-[11px] text-slate-500 mt-0.5">
                            Auto-filled from resume if present, or enter manually (10th, 12th & Graduation)
                          </p>
                        </div>
                      </div>

                      {/* Graduation Card */}
                      <div className="bg-white p-3 sm:p-4 rounded-xl border border-slate-200/80 shadow-2xs space-y-3">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 border-b border-slate-100 pb-2.5">
                          <div>
                            <label className="block text-xs font-bold text-slate-800">
                              Graduation Status <span className="text-red-500">*</span>
                            </label>
                            <p className="text-[10.5px] sm:text-[11px] text-slate-500">Select whether you have completed, are pursuing, or not pursuing graduation</p>
                          </div>

                          {/* Graduation Status Toggle Buttons: Completed | Pursuing | Not Pursuing */}
                          <div className="grid grid-cols-3 gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200 w-full sm:w-auto mt-1 sm:mt-0">
                            {(['Completed', 'Pursuing', 'Not Pursuing'] as const).map((status) => (
                              <button
                                key={status}
                                type="button"
                                onClick={() => {
                                  setGraduationStatus(status);
                                  if (fieldErrors.graduationCollege || fieldErrors.graduationYear || fieldErrors.graduationPercentage || fieldErrors.graduationCustomDegree) {
                                    setFieldErrors(prev => {
                                      const copy = { ...prev };
                                      delete copy.graduationCollege;
                                      delete copy.graduationYear;
                                      delete copy.graduationPercentage;
                                      delete copy.graduationCustomDegree;
                                      return copy;
                                    });
                                  }
                                }}
                                className={`px-1.5 sm:px-3 py-1.5 text-[11px] sm:text-xs font-bold rounded-lg transition-all cursor-pointer text-center flex items-center justify-center whitespace-nowrap ${
                                  graduationStatus === status
                                    ? status === 'Not Pursuing'
                                      ? 'bg-amber-600 text-white shadow-xs'
                                      : 'bg-blue-600 text-white shadow-xs'
                                    : 'text-slate-600 hover:text-slate-900'
                                }`}
                              >
                                {status}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* If Not Pursuing */}
                        {graduationStatus === 'Not Pursuing' && (
                          <div className="bg-amber-50/70 border border-amber-200/80 rounded-xl p-3 flex items-center gap-2.5 animate-in fade-in">
                            <AlertCircle size={16} className="text-amber-600 shrink-0" />
                            <p className="text-xs text-amber-800 font-medium">
                              Not pursuing graduation (Direct CA entry / Foundation route). No graduation details are required.
                            </p>
                          </div>
                        )}

                        {/* If Completed or Pursuing */}
                        {graduationStatus !== 'Not Pursuing' && (
                          <div className="space-y-3 animate-in fade-in">
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                              {/* Degree / Course */}
                              <div>
                                <label htmlFor="graduationDegree" className="block text-xs font-semibold text-slate-700 mb-1">
                                  Degree / Course <span className="text-red-500">*</span>
                                </label>
                                <select
                                  id="graduationDegree"
                                  value={graduationDegree}
                                  onChange={(e) => setGraduationDegree(e.target.value)}
                                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 bg-white font-medium outline-none cursor-pointer"
                                >
                                  {GRADUATION_DEGREES.map((d) => (
                                    <option key={d} value={d}>{d}</option>
                                  ))}
                                </select>
                                {graduationDegree === 'Other' && (
                                  <input
                                    type="text"
                                    id="graduationCustomDegree"
                                    placeholder="Specify your degree (e.g. BAF, BBI)"
                                    value={graduationCustomDegree}
                                    onChange={(e) => {
                                      setGraduationCustomDegree(e.target.value);
                                      if (fieldErrors.graduationCustomDegree) setFieldErrors(prev => ({ ...prev, graduationCustomDegree: '' }));
                                    }}
                                    className={`mt-1.5 w-full px-3 py-1.5 text-xs border rounded-lg outline-none font-medium ${
                                      fieldErrors.graduationCustomDegree ? 'border-rose-500 bg-rose-50/20' : 'border-slate-200'
                                    }`}
                                  />
                                )}
                                {fieldErrors.graduationCustomDegree && (
                                  <p className="mt-1 text-[11px] font-semibold text-rose-600">{fieldErrors.graduationCustomDegree}</p>
                                )}
                              </div>

                              {/* College / University Name */}
                              <div className="sm:col-span-2 lg:col-span-1">
                                <label htmlFor="graduationCollege" className="block text-xs font-semibold text-slate-700 mb-1">
                                  College / University Name <span className="text-red-500">*</span>
                                </label>
                                <input
                                  type="text"
                                  id="graduationCollege"
                                  name="graduationCollege"
                                  list="collegesListRegister"
                                  value={graduationCollege}
                                  onChange={(e) => {
                                    setGraduationCollege(e.target.value);
                                    if (fieldErrors.graduationCollege) setFieldErrors(prev => ({ ...prev, graduationCollege: '' }));
                                  }}
                                  placeholder="e.g. Delhi University / HR College"
                                  className={`w-full px-3 py-2 text-xs border rounded-lg focus:ring-2 focus:ring-blue-500/20 bg-white font-medium outline-none transition-all ${
                                    fieldErrors.graduationCollege ? 'border-rose-500 ring-2 ring-rose-500/20 bg-rose-50/20' : 'border-slate-200'
                                  }`}
                                />
                                <datalist id="collegesListRegister">
                                  {COLLEGES.map((c) => (
                                    <option key={c} value={c} />
                                  ))}
                                </datalist>
                                {fieldErrors.graduationCollege && (
                                  <p className="mt-1 text-[11px] font-semibold text-rose-600">{fieldErrors.graduationCollege}</p>
                                )}
                              </div>

                              {/* Degree Type (Regular vs Correspondence) */}
                              <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">
                                  Degree Mode
                                </label>
                                <div className="flex bg-slate-100 p-0.5 rounded-lg border border-slate-200">
                                  <button
                                    type="button"
                                    onClick={() => setGraduationType('REGULAR')}
                                    className={`flex-1 py-1.5 text-[11px] font-bold rounded-md transition-all cursor-pointer ${
                                      graduationType === 'REGULAR' ? 'bg-white text-blue-600 shadow-2xs font-bold' : 'text-slate-600'
                                    }`}
                                  >
                                    Regular
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setGraduationType('CORRESPONDENCE')}
                                    className={`flex-1 py-1.5 text-[11px] font-bold rounded-md transition-all cursor-pointer ${
                                      graduationType === 'CORRESPONDENCE' ? 'bg-white text-blue-600 shadow-2xs font-bold' : 'text-slate-600'
                                    }`}
                                  >
                                    Distance / Open
                                  </button>
                                </div>
                              </div>
                            </div>

                            {/* Year of Completion & Percentage / CGPA (For Completed status) */}
                            {graduationStatus === 'Completed' && (
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 border-t border-slate-100">
                                <div>
                                  <label htmlFor="graduationYear" className="block text-xs font-semibold text-slate-700 mb-1">
                                    Year of Completion <span className="text-red-500">*</span>
                                  </label>
                                  <select
                                    id="graduationYear"
                                    value={graduationYear}
                                    onChange={(e) => {
                                      setGraduationYear(e.target.value);
                                      if (fieldErrors.graduationYear) setFieldErrors(prev => ({ ...prev, graduationYear: '' }));
                                    }}
                                    className={`w-full px-3 py-2 text-xs border rounded-lg focus:ring-2 focus:ring-blue-500/20 bg-white font-medium outline-none cursor-pointer ${
                                      fieldErrors.graduationYear ? 'border-rose-500 bg-rose-50/20' : 'border-slate-200'
                                    }`}
                                  >
                                    <option value="">Select Year</option>
                                    {YEARS.map((y) => (
                                      <option key={y} value={y}>{y}</option>
                                    ))}
                                  </select>
                                  {fieldErrors.graduationYear && (
                                    <p className="mt-1 text-[11px] font-semibold text-rose-600">{fieldErrors.graduationYear}</p>
                                  )}
                                </div>

                                <div>
                                  <label htmlFor="graduationPercentage" className="block text-xs font-semibold text-slate-700 mb-1">
                                    Graduation Percentage (%) / CGPA <span className="text-red-500">*</span>
                                  </label>
                                  <input
                                    type="text"
                                    id="graduationPercentage"
                                    value={graduationPercentage}
                                    onChange={(e) => {
                                      setGraduationPercentage(e.target.value);
                                      if (fieldErrors.graduationPercentage) setFieldErrors(prev => ({ ...prev, graduationPercentage: '' }));
                                    }}
                                    placeholder="e.g. 75.5 or 8.2 CGPA"
                                    className={`w-full px-3 py-2 text-xs border rounded-lg focus:ring-2 focus:ring-blue-500/20 bg-white font-medium outline-none transition-all ${
                                      fieldErrors.graduationPercentage ? 'border-rose-500 ring-2 ring-rose-500/20 bg-rose-50/20' : 'border-slate-200'
                                    }`}
                                  />
                                  {fieldErrors.graduationPercentage && (
                                    <p className="mt-1 text-[11px] font-semibold text-rose-600">{fieldErrors.graduationPercentage}</p>
                                  )}
                                </div>
                              </div>
                            )}

                            {/* For Pursuing status */}
                            {graduationStatus === 'Pursuing' && (
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 border-t border-slate-100">
                                <div>
                                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                                    Expected Completion Year (Optional)
                                  </label>
                                  <select
                                    value={graduationYear}
                                    onChange={(e) => setGraduationYear(e.target.value)}
                                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 bg-white font-medium outline-none cursor-pointer"
                                  >
                                    <option value="">Select Expected Year</option>
                                    {YEARS.map((y) => (
                                      <option key={y} value={y}>{y}</option>
                                    ))}
                                  </select>
                                </div>
                                <div>
                                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                                    Current % / CGPA (Optional)
                                  </label>
                                  <input
                                    type="text"
                                    value={graduationPercentage}
                                    onChange={(e) => setGraduationPercentage(e.target.value)}
                                    placeholder="e.g. 72.0 or 7.8 CGPA"
                                    className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 bg-white font-medium outline-none"
                                  />
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Class 12th & Class 10th Grid (Without 'Other' Board Option) */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                        {/* Class 12th Card */}
                        <div className="bg-white p-3.5 sm:p-4 rounded-xl border border-slate-200/80 shadow-2xs space-y-3">
                          <div className="border-b border-slate-100 pb-2">
                            <h4 className="text-xs font-bold text-slate-800">Class XII (Senior Secondary) *</h4>
                            <p className="text-[11px] text-slate-500">Board, passing year & score</p>
                          </div>

                          <div className="space-y-2.5">
                            <div>
                              <label htmlFor="class12Percentage" className="block text-xs font-semibold text-slate-700 mb-1">
                                Percentage (%) <span className="text-red-500">*</span>
                              </label>
                              <input
                                type="number"
                                step="any"
                                min="30"
                                max="100"
                                id="class12Percentage"
                                value={class12Percentage}
                                onChange={(e) => {
                                  setClass12Percentage(e.target.value);
                                  if (fieldErrors.class12Percentage) setFieldErrors(prev => ({ ...prev, class12Percentage: '' }));
                                }}
                                placeholder="e.g. 84.5"
                                className={`w-full px-3 py-2 text-xs border rounded-lg focus:ring-2 focus:ring-blue-500/20 bg-white font-medium outline-none transition-all ${
                                  fieldErrors.class12Percentage ? 'border-rose-500 ring-2 ring-rose-500/20 bg-rose-50/20' : 'border-slate-200'
                                }`}
                              />
                              {fieldErrors.class12Percentage && (
                                <p className="mt-1 text-[11px] font-semibold text-rose-600">{fieldErrors.class12Percentage}</p>
                              )}
                            </div>

                            <div className="grid grid-cols-2 gap-2">
                              <div>
                                <label htmlFor="class12Year" className="block text-xs font-semibold text-slate-700 mb-1">
                                  Passing Year <span className="text-red-500">*</span>
                                </label>
                                <select
                                  id="class12Year"
                                  value={class12Year}
                                  onChange={(e) => {
                                    setClass12Year(e.target.value);
                                    if (fieldErrors.class12Year) setFieldErrors(prev => ({ ...prev, class12Year: '' }));
                                  }}
                                  className={`w-full px-2.5 py-2 text-xs border rounded-lg focus:ring-2 focus:ring-blue-500/20 bg-white font-medium outline-none cursor-pointer ${
                                    fieldErrors.class12Year ? 'border-rose-500 bg-rose-50/20' : 'border-slate-200'
                                  }`}
                                >
                                  <option value="">Select Year</option>
                                  {YEARS.map((y) => (
                                    <option key={y} value={y}>{y}</option>
                                  ))}
                                </select>
                                {fieldErrors.class12Year && (
                                  <p className="mt-1 text-[11px] font-semibold text-rose-600">{fieldErrors.class12Year}</p>
                                )}
                              </div>

                              <div>
                                <label htmlFor="class12Board" className="block text-xs font-semibold text-slate-700 mb-1">
                                  Board <span className="text-red-500">*</span>
                                </label>
                                <select
                                  id="class12Board"
                                  value={class12Board}
                                  onChange={(e) => {
                                    setClass12Board(e.target.value);
                                    if (fieldErrors.class12Board) setFieldErrors(prev => ({ ...prev, class12Board: '' }));
                                  }}
                                  className="w-full px-2.5 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 bg-white font-medium outline-none cursor-pointer"
                                >
                                  {BOARDS.map((b) => (
                                    <option key={b} value={b}>{b}</option>
                                  ))}
                                </select>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Class 10th Card */}
                        <div className="bg-white p-3.5 sm:p-4 rounded-xl border border-slate-200/80 shadow-2xs space-y-3">
                          <div className="border-b border-slate-100 pb-2">
                            <h4 className="text-xs font-bold text-slate-800">Class X (Secondary School) *</h4>
                            <p className="text-[11px] text-slate-500">Board, passing year & score</p>
                          </div>

                          <div className="space-y-2.5">
                            <div>
                              <label htmlFor="class10Percentage" className="block text-xs font-semibold text-slate-700 mb-1">
                                Percentage (%) <span className="text-red-500">*</span>
                              </label>
                              <input
                                type="number"
                                step="any"
                                min="30"
                                max="100"
                                id="class10Percentage"
                                value={class10Percentage}
                                onChange={(e) => {
                                  setClass10Percentage(e.target.value);
                                  if (fieldErrors.class10Percentage) setFieldErrors(prev => ({ ...prev, class10Percentage: '' }));
                                }}
                                placeholder="e.g. 88.5"
                                className={`w-full px-3 py-2 text-xs border rounded-lg focus:ring-2 focus:ring-blue-500/20 bg-white font-medium outline-none transition-all ${
                                  fieldErrors.class10Percentage ? 'border-rose-500 ring-2 ring-rose-500/20 bg-rose-50/20' : 'border-slate-200'
                                }`}
                              />
                              {fieldErrors.class10Percentage && (
                                <p className="mt-1 text-[11px] font-semibold text-rose-600">{fieldErrors.class10Percentage}</p>
                              )}
                            </div>

                            <div className="grid grid-cols-2 gap-2">
                              <div>
                                <label htmlFor="class10Year" className="block text-xs font-semibold text-slate-700 mb-1">
                                  Passing Year <span className="text-red-500">*</span>
                                </label>
                                <select
                                  id="class10Year"
                                  value={class10Year}
                                  onChange={(e) => {
                                    setClass10Year(e.target.value);
                                    if (fieldErrors.class10Year) setFieldErrors(prev => ({ ...prev, class10Year: '' }));
                                  }}
                                  className={`w-full px-2.5 py-2 text-xs border rounded-lg focus:ring-2 focus:ring-blue-500/20 bg-white font-medium outline-none cursor-pointer ${
                                    fieldErrors.class10Year ? 'border-rose-500 bg-rose-50/20' : 'border-slate-200'
                                  }`}
                                >
                                  <option value="">Select Year</option>
                                  {YEARS.map((y) => (
                                    <option key={y} value={y}>{y}</option>
                                  ))}
                                </select>
                                {fieldErrors.class10Year && (
                                  <p className="mt-1 text-[11px] font-semibold text-rose-600">{fieldErrors.class10Year}</p>
                                )}
                              </div>

                              <div>
                                <label htmlFor="class10Board" className="block text-xs font-semibold text-slate-700 mb-1">
                                  Board <span className="text-red-500">*</span>
                                </label>
                                <select
                                  id="class10Board"
                                  value={class10Board}
                                  onChange={(e) => {
                                    setClass10Board(e.target.value);
                                    if (fieldErrors.class10Board) setFieldErrors(prev => ({ ...prev, class10Board: '' }));
                                  }}
                                  className="w-full px-2.5 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 bg-white font-medium outline-none cursor-pointer"
                                >
                                  {BOARDS.map((b) => (
                                    <option key={b} value={b}>{b}</option>
                                  ))}
                                </select>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Qualification & Career Stage */}
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-2">
                        Current Qualification & Career Stage *
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {/* Fresher Card */}
                        <div
                          onClick={() => {
                            setWorkStatus('fresher');
                            setFieldErrors(prev => {
                              const copy = { ...prev };
                              delete copy.caFinalCompletionYear;
                              delete copy.experienceYears;
                              delete copy.currentCompanyName;
                              delete copy.currentDesignation;
                              delete copy.workProfile;
                              delete copy.noticePeriod;
                              delete copy.currentCTC;
                              delete copy.expectedCTC;
                              delete copy.big6Articleship;
                              return copy;
                            });
                          }}
                          className={`border rounded-xl sm:rounded-2xl p-3 sm:p-3.5 cursor-pointer flex items-center justify-between transition-all ${
                            workStatus === 'fresher'
                              ? 'border-blue-600 bg-blue-50/40 ring-1 ring-blue-600/30 shadow-xs'
                              : 'border-slate-200 hover:border-slate-300 bg-white'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                            <div className={`w-8 h-8 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center shrink-0 ${
                              workStatus === 'fresher' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-500'
                            }`}>
                              <GraduationCap size={16} />
                            </div>
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-slate-900 truncate">Fresher / Semi-CA</div>
                              <div className="text-[10.5px] sm:text-[11px] text-slate-500 truncate">Recent pass / Articleship</div>
                            </div>
                          </div>
                          <div className={`w-5 h-5 rounded-full flex items-center justify-center border shrink-0 transition-colors ${
                            workStatus === 'fresher'
                              ? 'border-blue-600 bg-blue-600 text-white'
                              : 'border-slate-300'
                          }`}>
                            {workStatus === 'fresher' && <Check size={12} strokeWidth={3} />}
                          </div>
                        </div>

                        {/* Experienced Card */}
                        <div
                          onClick={() => {
                            setWorkStatus('experienced');
                            setFieldErrors(prev => {
                              const copy = { ...prev };
                              Object.keys(copy).forEach(k => {
                                if (
                                  k.startsWith('articleship') || 
                                  k === 'natureOfWork' || 
                                  k === 'otherNatureOfWork' || 
                                  k === 'gmcsCompleted' || 
                                  k === 'industrialTrainee' || 
                                  k === 'listedCompanyWork' ||
                                  k === 'caFinalPercentage' ||
                                  k === 'big6Articleship'
                                ) {
                                  delete copy[k];
                                }
                              });
                              return copy;
                            });
                          }}
                          className={`border rounded-xl sm:rounded-2xl p-3 sm:p-3.5 cursor-pointer flex items-center justify-between transition-all ${
                            workStatus === 'experienced'
                              ? 'border-blue-600 bg-blue-50/40 ring-1 ring-blue-600/30 shadow-xs'
                              : 'border-slate-200 hover:border-slate-300 bg-white'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                            <div className={`w-8 h-8 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center shrink-0 ${
                              workStatus === 'experienced' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-500'
                            }`}>
                              <Briefcase size={16} />
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-1 sm:gap-1.5 flex-wrap">
                                <span className="text-xs font-bold text-slate-900">Experienced CA</span>
                                <span className="text-[9px] sm:text-[10px] font-bold text-amber-700 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded shrink-0">
                                  2+ Years Exp.
                                </span>
                              </div>
                              <div className="text-[10.5px] sm:text-[11px] text-slate-500 mt-0.5 truncate">Post-qualification exp.</div>
                            </div>
                          </div>
                          <div className={`w-5 h-5 rounded-full flex items-center justify-center border shrink-0 transition-colors ${
                            workStatus === 'experienced'
                              ? 'border-blue-600 bg-blue-600 text-white'
                              : 'border-slate-300'
                          }`}>
                            {workStatus === 'experienced' && <Check size={12} strokeWidth={3} />}
                          </div>
                        </div>
                      </div>

                      {/* Fresher Articleship Details Form */}
                      {workStatus === 'fresher' && (
                        <div className="mt-3.5 bg-blue-50/80 border border-blue-200/90 rounded-xl sm:rounded-2xl p-3 sm:p-5 space-y-3.5 sm:space-y-4 animate-in fade-in duration-200">
                          <div className="flex items-center gap-2 border-b border-blue-200/80 pb-3">
                            <GraduationCap className="w-5 h-5 text-blue-600" />
                            <div>
                              <h3 className="text-sm sm:text-base font-bold text-slate-900">
                                Articleship & Training Details <span className="text-red-500">*</span>
                              </h3>
                              <p className="text-[11px] text-slate-500 mt-0.5">
                                Enter your articleship firm, duration, completion date & nature of work
                              </p>
                            </div>
                          </div>

                          {/* Articleship Firms List */}
                          <div className="space-y-3">
                            {articleships.map((firm, idx) => (
                              <div key={idx} className="bg-white p-3.5 sm:p-4 rounded-xl border border-blue-100 shadow-2xs space-y-3 relative">
                                <div className="flex items-center justify-between">
                                  <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                                    <Building2 size={14} className="text-blue-600" />
                                    Articleship Firm {articleships.length > 1 ? `#${idx + 1}` : ''}
                                  </span>
                                  {idx > 0 && (
                                    <button
                                      type="button"
                                      onClick={() => removeArticleship(idx)}
                                      className="text-slate-400 hover:text-red-500 p-1 rounded transition-colors text-xs flex items-center gap-1"
                                    >
                                      <Trash2 size={13} /> Remove
                                    </button>
                                  )}
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                                  {/* Training Type */}
                                  <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                                      Training Type
                                    </label>
                                    <select
                                      value={firm.type}
                                      onChange={(e) => updateArticleship(idx, 'type', e.target.value)}
                                      className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white"
                                    >
                                      {ARTICLESHIP_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                                    </select>
                                    {firm.type === 'Other' && (
                                      <input
                                        type="text"
                                        placeholder="Specify training type"
                                        value={firm.customType || ''}
                                        onChange={(e) => updateArticleship(idx, 'customType', e.target.value)}
                                        className="mt-1.5 w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-blue-500"
                                      />
                                    )}
                                  </div>

                                  {/* Firm Name */}
                                  <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                                      Firm Name <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                      type="text"
                                      id={`articleshipFirm_${idx}`}
                                      name={`articleshipFirm_${idx}`}
                                      list={`caFirmsList-${idx}`}
                                      value={firm.firmName}
                                      onChange={(e) => {
                                        updateArticleship(idx, 'firmName', e.target.value);
                                        if (fieldErrors[`articleshipFirm_${idx}`]) {
                                          setFieldErrors(prev => ({ ...prev, [`articleshipFirm_${idx}`]: '' }));
                                        }
                                      }}
                                      placeholder="e.g. Deloitte, PwC, or Enter Firm Name"
                                      className={`w-full px-3 py-2 border rounded-xl text-xs sm:text-sm focus:outline-none bg-white transition-all ${
                                        fieldErrors[`articleshipFirm_${idx}`]
                                          ? 'border-rose-500 ring-2 ring-rose-500/20 bg-rose-50/20'
                                          : 'border-slate-200 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500'
                                      }`}
                                    />
                                    <datalist id={`caFirmsList-${idx}`}>
                                      {CA_FIRMS.map(f => <option key={f} value={f} />)}
                                    </datalist>
                                    {firm.firmName === 'Other' && (
                                      <input
                                        type="text"
                                        placeholder="Enter Firm Name"
                                        value={firm.customFirmName || ''}
                                        onChange={(e) => {
                                          updateArticleship(idx, 'customFirmName', e.target.value);
                                          if (fieldErrors[`articleshipFirm_${idx}`]) {
                                            setFieldErrors(prev => ({ ...prev, [`articleshipFirm_${idx}`]: '' }));
                                          }
                                        }}
                                        className="mt-1.5 w-full px-3 py-1.5 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-blue-500"
                                      />
                                    )}
                                    {fieldErrors[`articleshipFirm_${idx}`] && (
                                      <p className="mt-1 text-xs font-semibold text-rose-600 flex items-center gap-1 animate-in fade-in slide-in-from-top-1">
                                        <AlertCircle size={13} className="shrink-0 text-rose-600" />
                                        <span>{fieldErrors[`articleshipFirm_${idx}`]}</span>
                                      </p>
                                    )}
                                  </div>

                                  {/* Articleship City */}
                                  <div id={`articleshipCity_${idx}`}>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                                      Articleship City <span className="text-red-500">*</span>
                                    </label>
                                    <CityDropdownInput
                                      value={firm.city}
                                      onChange={(val) => {
                                        updateArticleship(idx, 'city', val);
                                        if (fieldErrors[`articleshipCity_${idx}`]) {
                                          setFieldErrors(prev => ({ ...prev, [`articleshipCity_${idx}`]: '' }));
                                        }
                                      }}
                                      placeholder="City where articleship done"
                                      required
                                    />
                                    {fieldErrors[`articleshipCity_${idx}`] && (
                                      <p className="mt-1 text-xs font-semibold text-rose-600 flex items-center gap-1 animate-in fade-in slide-in-from-top-1">
                                        <AlertCircle size={13} className="shrink-0 text-rose-600" />
                                        <span>{fieldErrors[`articleshipCity_${idx}`]}</span>
                                      </p>
                                    )}
                                  </div>

                                  {/* Number of Partners */}
                                  <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                                      Number of Partners
                                    </label>
                                    <select
                                      value={firm.noOfPartners || '1'}
                                      onChange={(e) => updateArticleship(idx, 'noOfPartners', e.target.value)}
                                      className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white cursor-pointer"
                                    >
                                      {PARTNER_OPTIONS.map(opt => (
                                        <option key={opt} value={opt}>
                                          {opt === '1' ? '1' : opt}
                                        </option>
                                      ))}
                                      {firm.noOfPartners && !PARTNER_OPTIONS.includes(firm.noOfPartners) && (
                                        <option value={firm.noOfPartners}>{firm.noOfPartners}</option>
                                      )}
                                    </select>
                                  </div>

                                  {/* Duration (Months) */}
                                  <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                                      Duration (Months) <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                      type="number"
                                      id={`articleshipMonths_${idx}`}
                                      name={`articleshipMonths_${idx}`}
                                      min="0"
                                      max="36"
                                      value={firm.noOfMonths}
                                      onChange={(e) => {
                                        updateArticleship(idx, 'noOfMonths', e.target.value);
                                        if (fieldErrors[`articleshipMonths_${idx}`]) {
                                          setFieldErrors(prev => ({ ...prev, [`articleshipMonths_${idx}`]: '' }));
                                        }
                                        if (fieldErrors.articleshipMonths) {
                                          setFieldErrors(prev => ({ ...prev, articleshipMonths: '' }));
                                        }
                                      }}
                                      placeholder="e.g. 36"
                                      className={`w-full px-3 py-2 border rounded-xl text-xs sm:text-sm focus:outline-none bg-white transition-all ${
                                        fieldErrors[`articleshipMonths_${idx}`]
                                          ? 'border-rose-500 ring-2 ring-rose-500/20 bg-rose-50/20'
                                          : 'border-slate-200 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500'
                                      }`}
                                    />
                                    {fieldErrors[`articleshipMonths_${idx}`] && (
                                      <p className="mt-1 text-xs font-semibold text-rose-600 flex items-center gap-1 animate-in fade-in slide-in-from-top-1">
                                        <AlertCircle size={13} className="shrink-0 text-rose-600" />
                                        <span>{fieldErrors[`articleshipMonths_${idx}`]}</span>
                                      </p>
                                    )}
                                  </div>
                                </div>
                              </div>
                            ))}

                            <button
                              type="button"
                              onClick={addArticleship}
                              className="w-full py-2 border border-dashed border-blue-300 text-blue-600 hover:bg-blue-100/50 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                            >
                              <Plus size={14} /> Add Another Articleship / Training Firm
                            </button>

                            {/* Live Articleship Duration Summary & Warning */}
                            {(() => {
                              const totalMonths = articleships.reduce((acc, curr) => acc + (parseInt(curr.noOfMonths, 10) || 0), 0);
                              const isValid = totalMonths === 24 || totalMonths === 36;
                              return (
                                <div className={`p-3.5 rounded-xl border transition-all ${
                                  isValid 
                                    ? 'bg-emerald-50/90 border-emerald-300 text-emerald-900 shadow-2xs' 
                                    : 'bg-amber-50 border-amber-300 text-amber-900 shadow-2xs'
                                }`}>
                                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 font-bold text-xs sm:text-sm">
                                    <span className="flex items-center gap-2">
                                      {isValid ? (
                                        <CheckCircle2 size={17} className="text-emerald-600 shrink-0" />
                                      ) : (
                                        <AlertCircle size={17} className="text-amber-600 shrink-0" />
                                      )}
                                      Total Articleship Duration: {totalMonths} Months
                                    </span>
                                    <span className={`text-[11px] px-2.5 py-0.5 rounded-full font-bold self-start sm:self-auto ${
                                      isValid 
                                        ? 'bg-emerald-200/80 text-emerald-900' 
                                        : 'bg-amber-200 text-amber-900'
                                    }`}>
                                      {totalMonths === 24 ? '✓ 24 Months (2-Year New Scheme)' : totalMonths === 36 ? '✓ 36 Months (3-Year Old Scheme)' : 'Warning: Duration must be 24 or 36'}
                                    </span>
                                  </div>
                                  {!isValid && (
                                    <p className="text-[11.5px] leading-relaxed text-amber-800 mt-2 font-medium">
                                      <strong>Required Rule:</strong> Articleship ka total duration (chahe aap 1 firm dalein ya multiple firms) ya to exactly <strong>24 Months</strong> (New Scheme) hona chahiye ya <strong>36 Months</strong> (Old Scheme). Na 24 se kam, na 36 se zyada. Current total: <strong>{totalMonths} Months</strong>. Please firm durations check karein.
                                    </p>
                                  )}
                                  {fieldErrors.articleshipMonths && (
                                    <p className="text-xs text-red-600 font-semibold mt-1.5">
                                      {fieldErrors.articleshipMonths}
                                    </p>
                                  )}
                                </div>
                              );
                            })()}
                          </div>

                          {/* Completion Date & Training Questions */}
                          <div className="bg-white p-3.5 sm:p-4 rounded-xl border border-blue-100 shadow-2xs space-y-3">
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                              {/* Completion Month & Year */}
                              <div id="articleshipCompletionDate">
                                <label className="block text-xs font-semibold text-slate-700 mb-1">
                                  Completion / Due Date <span className="text-red-500">*</span>
                                </label>
                                <div className="grid grid-cols-2 gap-1.5">
                                  <select
                                    value={articleshipCompletionMonth}
                                    onChange={(e) => {
                                      setArticleshipCompletionMonth(e.target.value);
                                      if (fieldErrors.articleshipCompletionDate) setFieldErrors(prev => ({ ...prev, articleshipCompletionDate: '' }));
                                    }}
                                    className="w-full px-2.5 py-2 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white cursor-pointer"
                                  >
                                    {MONTHS.map(m => <option key={m} value={m}>{m}</option>)}
                                  </select>
                                  <select
                                    value={articleshipCompletionYear}
                                    onChange={(e) => {
                                      setArticleshipCompletionYear(e.target.value);
                                      if (fieldErrors.articleshipCompletionDate) setFieldErrors(prev => ({ ...prev, articleshipCompletionDate: '' }));
                                    }}
                                    className="w-full px-2.5 py-2 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white cursor-pointer"
                                  >
                                    {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
                                  </select>
                                </div>
                                {fieldErrors.articleshipCompletionDate && (
                                  <p className="mt-1 text-xs font-semibold text-rose-600 flex items-center gap-1 animate-in fade-in slide-in-from-top-1">
                                    <AlertCircle size={13} className="shrink-0 text-rose-600" />
                                    <span>{fieldErrors.articleshipCompletionDate}</span>
                                  </p>
                                )}
                              </div>

                              {/* GMCS Completed */}
                              <div id="gmcsCompleted">
                                <label className="block text-xs font-semibold text-slate-700 mb-1">
                                  GMCS Completed? <span className="text-red-500">*</span>
                                </label>
                                <div className="grid grid-cols-2 gap-1.5">
                                  {(['Yes', 'No'] as const).map(opt => (
                                    <button
                                      key={opt}
                                      type="button"
                                      onClick={() => {
                                        setGmcsCompleted(opt);
                                        if (fieldErrors.gmcsCompleted) setFieldErrors(prev => ({ ...prev, gmcsCompleted: '' }));
                                      }}
                                      className={`py-2 text-xs font-semibold rounded-xl border transition-all cursor-pointer ${
                                        gmcsCompleted === opt
                                          ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                                      }`}
                                    >
                                      {opt}
                                    </button>
                                  ))}
                                </div>
                                {fieldErrors.gmcsCompleted && (
                                  <p className="mt-1 text-xs font-semibold text-rose-600 flex items-center gap-1 animate-in fade-in slide-in-from-top-1">
                                    <AlertCircle size={13} className="shrink-0 text-rose-600" />
                                    <span>{fieldErrors.gmcsCompleted}</span>
                                  </p>
                                )}
                              </div>

                              {/* Industrial Trainee */}
                              <div id="industrialTrainee">
                                <label className="block text-xs font-semibold text-slate-700 mb-1">
                                  Industrial Trainee? <span className="text-red-500">*</span>
                                </label>
                                <div className="grid grid-cols-2 gap-1.5">
                                  {(['Yes', 'No'] as const).map(opt => (
                                    <button
                                      key={opt}
                                      type="button"
                                      onClick={() => {
                                        setIndustrialTrainee(opt);
                                        if (fieldErrors.industrialTrainee) setFieldErrors(prev => ({ ...prev, industrialTrainee: '' }));
                                      }}
                                      className={`py-2 text-xs font-semibold rounded-xl border transition-all cursor-pointer ${
                                        industrialTrainee === opt
                                          ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                                      }`}
                                    >
                                      {opt}
                                    </button>
                                  ))}
                                </div>
                                {fieldErrors.industrialTrainee && (
                                  <p className="mt-1 text-xs font-semibold text-rose-600 flex items-center gap-1 animate-in fade-in slide-in-from-top-1">
                                    <AlertCircle size={13} className="shrink-0 text-rose-600" />
                                    <span>{fieldErrors.industrialTrainee}</span>
                                  </p>
                                )}
                              </div>

                              {/* Listed Company Work */}
                              <div id="listedCompanyWork">
                                <label className="block text-xs font-semibold text-slate-700 mb-1">
                                  Listed Company Work? <span className="text-red-500">*</span>
                                </label>
                                <div className="grid grid-cols-2 gap-1.5">
                                  {(['Yes', 'No'] as const).map(opt => (
                                    <button
                                      key={opt}
                                      type="button"
                                      onClick={() => {
                                        setListedCompanyWork(opt);
                                        if (fieldErrors.listedCompanyWork) setFieldErrors(prev => ({ ...prev, listedCompanyWork: '' }));
                                      }}
                                      className={`py-2 text-xs font-semibold rounded-xl border transition-all cursor-pointer ${
                                        listedCompanyWork === opt
                                          ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                                      }`}
                                    >
                                      {opt}
                                    </button>
                                  ))}
                                </div>
                                {fieldErrors.listedCompanyWork && (
                                  <p className="mt-1 text-xs font-semibold text-rose-600 flex items-center gap-1 animate-in fade-in slide-in-from-top-1">
                                    <AlertCircle size={13} className="shrink-0 text-rose-600" />
                                    <span>{fieldErrors.listedCompanyWork}</span>
                                  </p>
                                )}
                              </div>

                              {/* Big 6 Audit Firms Question - Fresher */}
                              <div id="big6Articleship" className="col-span-full">
                                <label className="block text-xs font-semibold text-slate-700 mb-2">
                                  Have you completed your articleship from any of the Big 6 Audit Firms? <span className="text-red-500">*</span>
                                  <span className="block text-[10.5px] font-normal text-slate-500 mt-0.5">(Deloitte, PwC, EY, KPMG, Grant Thornton, BDO)</span>
                                </label>
                                <div className="grid grid-cols-2 gap-1.5">
                                  {(['Yes', 'No'] as const).map(opt => (
                                    <button
                                      key={opt}
                                      type="button"
                                      onClick={() => {
                                        setBig6Articleship(opt);
                                        if (fieldErrors.big6Articleship) setFieldErrors(prev => ({ ...prev, big6Articleship: '' }));
                                      }}
                                      className={`py-2 text-xs font-semibold rounded-xl border transition-all cursor-pointer ${big6Articleship === opt ? 'bg-blue-600 text-white border-blue-600 shadow-xs' : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'}`}
                                    >
                                      {opt}
                                    </button>
                                  ))}
                                </div>
                                {fieldErrors.big6Articleship && (
                                  <p className="mt-1 text-xs font-semibold text-rose-600 flex items-center gap-1 animate-in fade-in slide-in-from-top-1">
                                    <AlertCircle size={13} className="shrink-0 text-rose-600" />
                                    <span>{fieldErrors.big6Articleship}</span>
                                  </p>
                                )}
                              </div>
                            </div>
                          </div>

                          {/* Nature of Work */}
                          <div id="natureOfWork" className="bg-white p-3.5 sm:p-4 rounded-xl border border-blue-100 shadow-2xs space-y-2.5">
                            <div className="flex items-center justify-between">
                              <label className="block text-xs font-bold text-slate-900">
                                Nature of Work <span className="text-red-500">*</span> <span className="text-[11px] font-normal text-slate-500">(Select at least one)</span>
                              </label>
                              <span className="text-[10.5px] font-medium text-blue-600">
                                {selectedNatureOfWork.length} selected
                              </span>
                            </div>

                            <div className="flex flex-wrap gap-1.5">
                              {NATURE_OF_WORK.map(work => {
                                const isSel = selectedNatureOfWork.includes(work);
                                return (
                                  <button
                                    key={work}
                                    type="button"
                                    onClick={() => {
                                      toggleNatureWork(work);
                                      if (fieldErrors.natureOfWork) setFieldErrors(prev => ({ ...prev, natureOfWork: '' }));
                                    }}
                                    className={`px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-all cursor-pointer ${
                                      isSel
                                        ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                                    }`}
                                  >
                                    {work}
                                  </button>
                                );
                              })}
                            </div>
                            {fieldErrors.natureOfWork && (
                              <p className="mt-1 text-xs font-semibold text-rose-600 flex items-center gap-1 animate-in fade-in slide-in-from-top-1">
                                <AlertCircle size={13} className="shrink-0 text-rose-600" />
                                <span>{fieldErrors.natureOfWork}</span>
                              </p>
                            )}

                            {selectedNatureOfWork.includes('Other') && (
                              <div id="otherNatureOfWork" className="pt-2">
                                <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                                  Specify Other Nature of Work <span className="text-red-500">*</span>
                                </label>
                                <input
                                  type="text"
                                  value={otherNatureOfWork}
                                  onChange={(e) => {
                                    setOtherNatureOfWork(e.target.value);
                                    if (fieldErrors.otherNatureOfWork) setFieldErrors(prev => ({ ...prev, otherNatureOfWork: '' }));
                                  }}
                                  placeholder="e.g. ERP Implementation, SAP FICO, Transaction Advisory"
                                  className={`w-full px-3 py-2 border rounded-xl text-xs sm:text-sm focus:outline-none bg-white transition-all ${
                                    fieldErrors.otherNatureOfWork
                                      ? 'border-rose-500 ring-2 ring-rose-500/20 bg-rose-50/20'
                                      : 'border-slate-200 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500'
                                  }`}
                                />
                                {fieldErrors.otherNatureOfWork && (
                                  <p className="mt-1 text-xs font-semibold text-rose-600 flex items-center gap-1 animate-in fade-in slide-in-from-top-1">
                                    <AlertCircle size={13} className="shrink-0 text-rose-600" />
                                    <span>{fieldErrors.otherNatureOfWork}</span>
                                  </p>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Experienced Candidate Mandatory Details */}
                      {workStatus === 'experienced' && (
                        <div className="mt-3.5 bg-blue-50/80 border border-blue-200/90 rounded-xl sm:rounded-2xl p-3 sm:p-5 space-y-3.5 sm:space-y-4 animate-in fade-in duration-200">
                          <div className="flex items-center gap-2 border-b border-blue-200/80 pb-3">
                            <Briefcase className="w-5 h-5 text-blue-600 shrink-0" />
                            <div className="flex-1">
                              <div className="flex items-center justify-between flex-wrap gap-2">
                                <h3 className="text-sm sm:text-base font-bold text-slate-900">
                                  Experienced CA Employment Details <span className="text-red-500">*</span>
                                </h3>
                                <span className="text-[10.5px] font-bold text-amber-800 bg-amber-100/90 border border-amber-300 px-2.5 py-0.5 rounded-full">
                                  Min. 2+ Years Experience Required
                                </span>
                              </div>
                              <p className="text-[11px] text-slate-500 mt-0.5">
                                Enter your current company, designation, experience & salary package
                              </p>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {/* CA Final Year Dropdown (1970 to Present) */}
                            <div>
                              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                                Which CA Final Year Completed? <span className="text-red-500">*</span>
                              </label>
                              <select
                                id="caFinalCompletionYear"
                                name="caFinalCompletionYear"
                                required={workStatus === 'experienced'}
                                value={caFinalCompletionYear}
                                onChange={(e) => {
                                   setCaFinalCompletionYear(e.target.value);
                                  setCaFinal(prev => ({ ...prev, completionSessionYear: e.target.value }));
                                  if (fieldErrors.caFinalCompletionYear) setFieldErrors(prev => ({ ...prev, caFinalCompletionYear: '' }));
                                }}
                                onBlur={() => {
                                  if (workStatus === 'experienced' && !caFinalCompletionYear) {
                                    setFieldErrors(prev => ({ ...prev, caFinalCompletionYear: 'Please fill this field: Which CA Final Year Completed?' }));
                                  }
                                }}
                                className={`w-full px-3.5 py-2.5 border rounded-xl text-sm focus:outline-none bg-white font-medium cursor-pointer transition-all ${
                                  fieldErrors.caFinalCompletionYear
                                    ? 'border-rose-500 ring-2 ring-rose-500/20 bg-rose-50/20'
                                    : 'border-slate-200 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500'
                                }`}
                              >
                                <option value="">-- Select Year (1970 to Present) --</option>
                                {YEARS_1970.map(y => (
                                  <option key={y} value={y}>{y}</option>
                                ))}
                              </select>
                              {fieldErrors.caFinalCompletionYear && (
                                <p className="mt-1 text-xs font-semibold text-rose-600 flex items-center gap-1 animate-in fade-in slide-in-from-top-1">
                                  <AlertCircle size={13} className="shrink-0 text-rose-600" />
                                  <span>{fieldErrors.caFinalCompletionYear}</span>
                                </p>
                              )}
                            </div>

                            {/* Total Experience Years */}
                            <div>
                              <div className="flex items-center justify-between mb-1">
                                <label className="block text-xs font-semibold text-slate-700">
                                  Total Work Experience <span className="text-red-500">*</span>
                                </label>
                                <span className="text-[10px] font-bold text-amber-700 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded">
                                  2+ Years Required
                                </span>
                              </div>
                              <div className="mb-1.5 text-[11px] font-semibold text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5 flex items-center gap-1.5">
                                <AlertCircle size={13} className="text-amber-600 shrink-0" />
                                <span>Minimum 2+ Years Post-Qualification Experience Required</span>
                              </div>
                              <select
                                id="experienceYears"
                                name="experienceYears"
                                required={workStatus === 'experienced'}
                                value={experienceYears}
                                onChange={(e) => {
                                  setExperienceYears(e.target.value);
                                  if (fieldErrors.experienceYears) setFieldErrors(prev => ({ ...prev, experienceYears: '' }));
                                }}
                                onBlur={() => {
                                  if (workStatus === 'experienced' && !experienceYears) {
                                    setFieldErrors(prev => ({ ...prev, experienceYears: 'Please fill this field: Total Work Experience' }));
                                  }
                                }}
                                className={`w-full px-3.5 py-2.5 border rounded-xl text-sm focus:outline-none bg-white font-medium cursor-pointer transition-all ${
                                  fieldErrors.experienceYears
                                    ? 'border-rose-500 ring-2 ring-rose-500/20 bg-rose-50/20'
                                    : 'border-slate-200 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500'
                                }`}
                              >
                                <option value="">-- Select Total Experience (Min. 2+ Years) --</option>
                                {EXPERIENCE_YEARS_OPTIONS.map(opt => (
                                  <option key={opt} value={opt}>{opt}</option>
                                ))}
                              </select>
                              {fieldErrors.experienceYears && (
                                <p className="mt-1 text-xs font-semibold text-rose-600 flex items-center gap-1 animate-in fade-in slide-in-from-top-1">
                                  <AlertCircle size={13} className="shrink-0 text-rose-600" />
                                  <span>{fieldErrors.experienceYears}</span>
                                </p>
                              )}
                            </div>

                            {/* Current Company Name */}
                            <div>
                              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                                Current / Most Recent Company <span className="text-red-500">*</span>
                              </label>
                              <div className="relative">
                                <Building2 size={16} className="absolute left-3 top-3 text-slate-400" />
                                <input
                                  type="text"
                                  id="currentCompanyName"
                                  name="currentCompanyName"
                                  required={workStatus === 'experienced'}
                                  value={currentCompanyName}
                                  onChange={(e) => {
                                    setCurrentCompanyName(e.target.value);
                                    if (fieldErrors.currentCompanyName) setFieldErrors(prev => ({ ...prev, currentCompanyName: '' }));
                                  }}
                                  onBlur={() => {
                                    if (workStatus === 'experienced' && !currentCompanyName.trim()) {
                                      setFieldErrors(prev => ({ ...prev, currentCompanyName: 'Please fill this field: Current / Most Recent Company Name' }));
                                    }
                                  }}
                                  placeholder="e.g. PwC, Infosys, Deloitte, Reliance"
                                  className={`w-full pl-9 pr-3.5 py-2.5 border rounded-xl text-sm focus:outline-none bg-white font-medium transition-all ${
                                    fieldErrors.currentCompanyName
                                      ? 'border-rose-500 ring-2 ring-rose-500/20 bg-rose-50/20'
                                      : 'border-slate-200 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500'
                                  }`}
                                />
                              </div>
                              {fieldErrors.currentCompanyName && (
                                <p className="mt-1 text-xs font-semibold text-rose-600 flex items-center gap-1 animate-in fade-in slide-in-from-top-1">
                                  <AlertCircle size={13} className="shrink-0 text-rose-600" />
                                  <span>{fieldErrors.currentCompanyName}</span>
                                </p>
                              )}
                            </div>

                            {/* Current Designation */}
                            <div>
                              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                                Current Designation / Role <span className="text-red-500">*</span>
                              </label>
                              <div className="relative">
                                <Briefcase size={16} className="absolute left-3 top-3 text-slate-400" />
                                <input
                                  type="text"
                                  id="currentDesignation"
                                  name="currentDesignation"
                                  required={workStatus === 'experienced'}
                                  value={currentDesignation}
                                  onChange={(e) => {
                                    setCurrentDesignation(e.target.value);
                                    if (fieldErrors.currentDesignation) setFieldErrors(prev => ({ ...prev, currentDesignation: '' }));
                                  }}
                                  onBlur={() => {
                                    if (workStatus === 'experienced' && !currentDesignation.trim()) {
                                      setFieldErrors(prev => ({ ...prev, currentDesignation: 'Please fill this field: Current Designation' }));
                                    }
                                  }}
                                  placeholder="e.g. Manager, Senior Associate, Financial Analyst"
                                  className={`w-full pl-9 pr-3.5 py-2.5 border rounded-xl text-sm focus:outline-none bg-white font-medium transition-all ${
                                    fieldErrors.currentDesignation
                                      ? 'border-rose-500 ring-2 ring-rose-500/20 bg-rose-50/20'
                                      : 'border-slate-200 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500'
                                  }`}
                                />
                              </div>
                              {fieldErrors.currentDesignation && (
                                <p className="mt-1 text-xs font-semibold text-rose-600 flex items-center gap-1 animate-in fade-in slide-in-from-top-1">
                                  <AlertCircle size={13} className="shrink-0 text-rose-600" />
                                  <span>{fieldErrors.currentDesignation}</span>
                                </p>
                              )}
                            </div>

                            {/* Work Profile & Notice Period */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              <div>
                                <label htmlFor="workProfile" className="block text-xs font-semibold text-slate-700 mb-1.5">
                                  Work Profile / Domain <span className="text-red-500">*</span>
                                </label>
                                <select
                                  id="workProfile"
                                  name="workProfile"
                                  required
                                  value={workProfile}
                                  onChange={(e) => {
                                    setWorkProfile(e.target.value);
                                    if (fieldErrors.workProfile) setFieldErrors(prev => ({ ...prev, workProfile: '' }));
                                  }}
                                  className={`w-full px-3.5 py-2.5 border rounded-xl text-sm focus:outline-none bg-white font-medium transition-all ${
                                    fieldErrors.workProfile
                                      ? 'border-rose-500 ring-2 ring-rose-500/20 bg-rose-50/20'
                                      : 'border-slate-200 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500'
                                  }`}
                                >
                                  <option value="">-- Select Work Profile / Domain --</option>
                                  <option value="Financial Reporting / FP&A">Financial Reporting / FP&A</option>
                                  <option value="Taxation - Direct / Indirect">Taxation - Direct / Indirect</option>
                                  <option value="Corp. Finance / Treasury">Corp. Finance / Treasury</option>
                                  <option value="Business Finance / Commercial Finance / Sales Finance">Business Finance / Commercial Finance / Sales Finance</option>
                                  <option value="Internal Audit / Compliance / Risk Officer / Forensic Audit">Internal Audit / Compliance / Risk Officer / Forensic Audit</option>
                                  <option value="Statutory Audit">Statutory Audit</option>
                                  <option value="Business Advisory / Consulting">Business Advisory / Consulting</option>
                                  <option value="M&A / Due Diligence / Transaction Advisory">M&A / Due Diligence / Transaction Advisory</option>
                                  <option value="Credit Appraisal / Relationship Management Roles">Credit Appraisal / Relationship Management Roles</option>
                                  <option value="Fund Raising / Project Finance / Loan Syndication">Fund Raising / Project Finance / Loan Syndication</option>
                                  <option value="Equity Research / Valuation">Equity Research / Valuation</option>
                                  <option value="Private Equity / Investment Banking / Equity Research">Private Equity / Investment Banking / Equity Research</option>
                                  <option value="Offshore Audit / Offshore Tax">Offshore Audit / Offshore Tax</option>
                                </select>
                                {fieldErrors.workProfile && (
                                  <p className="mt-1 text-xs font-semibold text-rose-600 flex items-center gap-1 animate-in fade-in slide-in-from-top-1">
                                    <AlertCircle size={13} className="shrink-0 text-rose-600" />
                                    <span>{fieldErrors.workProfile}</span>
                                  </p>
                                )}
                              </div>

                              <div>
                                <div className="flex items-center justify-between mb-1.5">
                                  <label htmlFor="noticePeriod" className="block text-xs font-semibold text-slate-700">
                                    Notice Period <span className="text-red-500">*</span>
                                  </label>
                                  {isCustomNoticePeriod && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setIsCustomNoticePeriod(false);
                                        setNoticePeriod('');
                                      }}
                                      className="text-[10.5px] font-semibold text-blue-600 hover:text-blue-700 hover:underline"
                                    >
                                      Select list
                                    </button>
                                  )}
                                </div>
                                {isCustomNoticePeriod ? (
                                  <input
                                    type="text"
                                    id="noticePeriod"
                                    name="noticePeriod"
                                    value={noticePeriod}
                                    onChange={(e) => {
                                      setNoticePeriod(e.target.value);
                                      if (fieldErrors.noticePeriod) setFieldErrors(prev => ({ ...prev, noticePeriod: '' }));
                                    }}
                                    placeholder="e.g. 2 Months / Serving notice"
                                    autoFocus
                                    className={`w-full px-3.5 py-2.5 border rounded-xl text-sm focus:outline-none bg-white font-medium transition-all ${
                                      fieldErrors.noticePeriod
                                        ? 'border-rose-500 ring-2 ring-rose-500/20 bg-rose-50/20'
                                        : 'border-slate-200 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500'
                                    }`}
                                  />
                                ) : (
                                  <select
                                    id="noticePeriod"
                                    name="noticePeriod"
                                    value={noticePeriod}
                                    onChange={(e) => {
                                      if (e.target.value === '__custom__') {
                                        setIsCustomNoticePeriod(true);
                                        setNoticePeriod('');
                                      } else {
                                        setNoticePeriod(e.target.value);
                                        if (fieldErrors.noticePeriod) setFieldErrors(prev => ({ ...prev, noticePeriod: '' }));
                                      }
                                    }}
                                    className={`w-full px-3.5 py-2.5 border rounded-xl text-sm focus:outline-none bg-white font-medium transition-all cursor-pointer ${
                                      fieldErrors.noticePeriod
                                        ? 'border-rose-500 ring-2 ring-rose-500/20 bg-rose-50/20'
                                        : 'border-slate-200 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500'
                                    }`}
                                  >
                                    <option value="">-- Select Notice Period --</option>
                                    {noticePeriod && !NOTICE_PERIOD_OPTIONS.includes(noticePeriod) && (
                                      <option value={noticePeriod}>{noticePeriod}</option>
                                    )}
                                    {NOTICE_PERIOD_OPTIONS.map((opt) => (
                                      <option key={opt} value={opt}>
                                        {opt}
                                      </option>
                                    ))}
                                    <option value="__custom__">Other / Custom Notice Period</option>
                                  </select>
                                )}
                                {fieldErrors.noticePeriod && (
                                  <p className="mt-1 text-xs font-semibold text-rose-600 flex items-center gap-1 animate-in fade-in slide-in-from-top-1">
                                    <AlertCircle size={13} className="shrink-0 text-rose-600" />
                                    <span>{fieldErrors.noticePeriod}</span>
                                  </p>
                                )}
                              </div>
                            </div>

                            {/* CTC Grid (Current CTC & Expected CTC) */}
                            <div className="grid grid-cols-2 gap-3">
                              <div>
                                <div className="flex items-center justify-between mb-1.5">
                                  <label htmlFor="currentCTC" className="block text-xs font-semibold text-slate-700">
                                    Current CTC (LPA) <span className="text-red-500">*</span>
                                  </label>
                                </div>
                                <input
                                  type="number"
                                  step="any"
                                  min="0"
                                  id="currentCTC"
                                  name="currentCTC"
                                  value={currentCTC}
                                  onChange={(e) => {
                                    setCurrentCTC(e.target.value);
                                    if (fieldErrors.currentCTC) setFieldErrors(prev => ({ ...prev, currentCTC: '' }));
                                  }}
                                  placeholder="e.g. 12.5"
                                  className={`w-full px-3.5 py-2.5 border rounded-xl text-sm focus:outline-none bg-white font-medium transition-all ${
                                    fieldErrors.currentCTC
                                      ? 'border-rose-500 ring-2 ring-rose-500/20 bg-rose-50/20'
                                      : 'border-slate-200 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500'
                                  }`}
                                />
                                {fieldErrors.currentCTC && (
                                  <p className="mt-1 text-xs font-semibold text-rose-600 flex items-center gap-1 animate-in fade-in slide-in-from-top-1">
                                    <AlertCircle size={13} className="shrink-0 text-rose-600" />
                                    <span>{fieldErrors.currentCTC}</span>
                                  </p>
                                )}
                              </div>
                              <div>
                                <div className="flex items-center justify-between mb-1.5">
                                  <label htmlFor="expectedCTC" className="block text-xs font-semibold text-slate-700">
                                    Expected CTC (LPA) <span className="text-red-500">*</span>
                                  </label>
                                </div>
                                <input
                                  type="number"
                                  step="any"
                                  min="0"
                                  id="expectedCTC"
                                  name="expectedCTC"
                                  value={expectedCTC}
                                  onChange={(e) => {
                                    setExpectedCTC(e.target.value);
                                    if (fieldErrors.expectedCTC) setFieldErrors(prev => ({ ...prev, expectedCTC: '' }));
                                  }}
                                  placeholder="e.g. 15.5"
                                  className={`w-full px-3.5 py-2.5 border rounded-xl text-sm focus:outline-none bg-white font-medium transition-all ${
                                    fieldErrors.expectedCTC
                                      ? 'border-rose-500 ring-2 ring-rose-500/20 bg-rose-50/20'
                                      : 'border-slate-200 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500'
                                  }`}
                                />
                                {fieldErrors.expectedCTC && (
                                  <p className="mt-1 text-xs font-semibold text-rose-600 flex items-center gap-1 animate-in fade-in slide-in-from-top-1">
                                    <AlertCircle size={13} className="shrink-0 text-rose-600" />
                                    <span>{fieldErrors.expectedCTC}</span>
                                  </p>
                                )}
                              </div>
                            </div>
                          </div>

                          {/* Big 6 Audit Firms Question - Experienced */}
                          <div id="big6Articleship" className="mt-1 bg-white p-3.5 rounded-xl border border-blue-100 shadow-2xs">
                            <label className="block text-xs font-semibold text-slate-700 mb-2">
                              Have you completed your articleship from any of the Big 6 Audit Firms? <span className="text-red-500">*</span>
                              <span className="block text-[10.5px] font-normal text-slate-500 mt-0.5">(Deloitte, PwC, EY, KPMG, Grant Thornton, BDO)</span>
                            </label>
                            <div className="grid grid-cols-2 gap-1.5">
                              {(['Yes', 'No'] as const).map(opt => (
                                <button
                                  key={opt}
                                  type="button"
                                  onClick={() => {
                                    setBig6Articleship(opt);
                                    if (fieldErrors.big6Articleship) setFieldErrors(prev => ({ ...prev, big6Articleship: '' }));
                                  }}
                                  className={`py-2.5 text-xs font-semibold rounded-xl border transition-all cursor-pointer ${big6Articleship === opt ? 'bg-blue-600 text-white border-blue-600 shadow-xs' : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'}`}
                                >
                                  {opt}
                                </button>
                              ))}
                            </div>
                            {fieldErrors.big6Articleship && (
                              <p className="mt-1.5 text-xs font-semibold text-rose-600 flex items-center gap-1 animate-in fade-in slide-in-from-top-1">
                                <AlertCircle size={13} className="shrink-0 text-rose-600" />
                                <span>{fieldErrors.big6Articleship}</span>
                              </p>
                            )}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* CA Intermediate Qualification Card */}
                    <div className="bg-slate-50/80 border border-slate-200/90 rounded-2xl p-4 sm:p-5 space-y-4">
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-slate-200/80 pb-3 gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <GraduationCap className="w-5 h-5 text-indigo-600" />
                            <h3 className="text-sm sm:text-base font-bold text-slate-900">
                              CA Intermediate Qualification Details <span className="text-red-500">*</span>
                            </h3>
                          </div>
                          <p className="text-[11px] text-slate-500 mt-0.5">
                            Auto-filled from resume if mentioned, or select manually (Mandatory)
                          </p>
                        </div>
                        <label className="flex items-center gap-2 cursor-pointer bg-indigo-50/90 px-3.5 py-1.5 rounded-xl border border-indigo-200/80 hover:bg-indigo-100/70 transition-colors shrink-0">
                          <input 
                            type="checkbox" 
                            checked={caInter.bothGroups1stAttempt} 
                            onChange={(e) => handleCaInterChange('bothGroups1stAttempt', e.target.checked)} 
                            className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500 cursor-pointer" 
                          />
                          <span className="text-xs text-indigo-950 font-bold">Both Groups - 1st Attempt</span>
                        </label>
                      </div>

                      {/* Group I & Group II Grids */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Group I */}
                        <div className="bg-white p-3.5 rounded-xl border border-slate-200/80 space-y-2.5 shadow-2xs">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">Group I</span>
                            <span className="text-[10px] text-indigo-600 font-semibold bg-indigo-50 px-2 py-0.5 rounded">Required</span>
                          </div>
                          <div className="grid grid-cols-3 gap-2">
                            <div>
                              <label className="block text-[10.5px] font-semibold text-slate-500 mb-1">Attempts *</label>
                              <select 
                                disabled={caInter.bothGroups1stAttempt} 
                                value={caInter.group1Attempts} 
                                onChange={(e) => handleCaInterChange('group1Attempts', e.target.value)} 
                                className="w-full px-2 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500/20 disabled:bg-slate-100 disabled:text-slate-400 font-medium bg-white cursor-pointer"
                              >
                                {ATTEMPTS.map(a => <option key={a} value={a}>{a}</option>)}
                              </select>
                            </div>
                            <div>
                              <label className="block text-[10.5px] font-semibold text-slate-500 mb-1">Month *</label>
                              <select 
                                value={caInter.group1Month} 
                                onChange={(e) => handleCaInterChange('group1Month', e.target.value)} 
                                className="w-full px-2 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500/20 font-medium bg-white cursor-pointer"
                              >
                                <option value="">Month</option>
                                {CA_EXAM_MONTHS.map(m => <option key={m} value={m}>{m}</option>)}
                              </select>
                            </div>
                            <div>
                              <label className="block text-[10.5px] font-semibold text-slate-500 mb-1">Year *</label>
                              <select 
                                value={caInter.group1Year} 
                                onChange={(e) => handleCaInterChange('group1Year', e.target.value)} 
                                className="w-full px-2 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500/20 font-medium bg-white cursor-pointer"
                              >
                                <option value="">Year</option>
                                {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
                              </select>
                            </div>
                          </div>
                        </div>

                        {/* Group II */}
                        <div className="bg-white p-3.5 rounded-xl border border-slate-200/80 space-y-2.5 shadow-2xs">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">Group II</span>
                            <span className="text-[10px] text-indigo-600 font-semibold bg-indigo-50 px-2 py-0.5 rounded">Required</span>
                          </div>
                          <div className="grid grid-cols-3 gap-2">
                            <div>
                              <label className="block text-[10.5px] font-semibold text-slate-500 mb-1">Attempts *</label>
                              <select 
                                disabled={caInter.bothGroups1stAttempt} 
                                value={caInter.group2Attempts} 
                                onChange={(e) => handleCaInterChange('group2Attempts', e.target.value)} 
                                className="w-full px-2 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500/20 disabled:bg-slate-100 disabled:text-slate-400 font-medium bg-white cursor-pointer"
                              >
                                {ATTEMPTS.map(a => <option key={a} value={a}>{a}</option>)}
                              </select>
                            </div>
                            <div>
                              <label className="block text-[10.5px] font-semibold text-slate-500 mb-1">Month *</label>
                              <select 
                                disabled={caInter.bothGroups1stAttempt} 
                                value={caInter.group2Month} 
                                onChange={(e) => handleCaInterChange('group2Month', e.target.value)} 
                                className="w-full px-2 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500/20 disabled:bg-slate-100 disabled:text-slate-400 font-medium bg-white cursor-pointer"
                              >
                                <option value="">Month</option>
                                {CA_EXAM_MONTHS.map(m => <option key={m} value={m}>{m}</option>)}
                              </select>
                            </div>
                            <div>
                              <label className="block text-[10.5px] font-semibold text-slate-500 mb-1">Year *</label>
                              <select 
                                disabled={caInter.bothGroups1stAttempt} 
                                value={caInter.group2Year} 
                                onChange={(e) => handleCaInterChange('group2Year', e.target.value)} 
                                className="w-full px-2 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500/20 disabled:bg-slate-100 disabled:text-slate-400 font-medium bg-white cursor-pointer"
                              >
                                <option value="">Year</option>
                                {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
                              </select>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Ranker & Completion Session */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-white p-3.5 rounded-xl border border-slate-200/80 shadow-2xs">
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">Ranker *</label>
                          <select 
                            value={caInter.ranker === 'No' ? 'No Rank' : caInter.ranker} 
                            onChange={(e) => handleCaInterChange('ranker', e.target.value)} 
                            className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500/20 font-medium bg-white cursor-pointer"
                          >
                            {RANKER_OPTIONS.map(opt => (
                              <option key={opt} value={opt}>{opt}</option>
                            ))}
                            {caInter.ranker && !RANKER_OPTIONS.includes(caInter.ranker) && caInter.ranker !== 'No' && (
                              <option value={caInter.ranker}>{caInter.ranker}</option>
                            )}
                          </select>
                        </div>
                        <div className="sm:col-span-2">
                          <label className="block text-xs font-semibold text-slate-700 mb-1">CA Inter Completion Session *</label>
                          <div className="grid grid-cols-2 gap-2">
                            <select 
                              disabled={caInter.bothGroups1stAttempt} 
                              value={caInter.completionSessionMonth} 
                              onChange={(e) => handleCaInterChange('completionSessionMonth', e.target.value)} 
                              className="w-full px-2.5 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500/20 disabled:bg-slate-100 disabled:text-slate-400 font-medium bg-white cursor-pointer"
                            >
                              <option value="">Month</option>
                              {CA_EXAM_MONTHS.map(m => <option key={m} value={m}>{m}</option>)}
                            </select>
                            <select 
                              disabled={caInter.bothGroups1stAttempt} 
                              value={caInter.completionSessionYear} 
                              onChange={(e) => handleCaInterChange('completionSessionYear', e.target.value)} 
                              className="w-full px-2.5 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500/20 disabled:bg-slate-100 disabled:text-slate-400 font-medium bg-white cursor-pointer"
                            >
                              <option value="">Year</option>
                              {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
                            </select>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* CA Final Qualification Card (Image 3) */}
                    <div className="bg-slate-50/80 border border-slate-200/90 rounded-2xl p-4 sm:p-5 space-y-4">
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-slate-200/80 pb-3 gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <GraduationCap className="w-5 h-5 text-blue-600" />
                            <h3 className="text-sm sm:text-base font-bold text-slate-900">
                              CA Final Qualification Details <span className="text-red-500">*</span>
                            </h3>
                          </div>
                          <p className="text-[11px] text-slate-500 mt-0.5">
                            Auto-filled from resume if mentioned, or select manually (Mandatory)
                          </p>
                        </div>
                        <label className="flex items-center gap-2 cursor-pointer bg-blue-50/90 px-3.5 py-1.5 rounded-xl border border-blue-200/80 hover:bg-blue-100/70 transition-colors shrink-0">
                          <input 
                            type="checkbox" 
                            checked={caFinal.bothGroups1stAttempt} 
                            onChange={(e) => handleCaFinalChange('bothGroups1stAttempt', e.target.checked)} 
                            className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 cursor-pointer" 
                          />
                          <span className="text-xs text-blue-950 font-bold">Both Groups - 1st Attempt</span>
                        </label>
                      </div>

                      {/* Group I & Group II Grids */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Group I */}
                        <div className="bg-white p-3.5 rounded-xl border border-slate-200/80 space-y-2.5 shadow-2xs">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">Group I</span>
                            <span className="text-[10px] text-blue-600 font-semibold bg-blue-50 px-2 py-0.5 rounded">Required</span>
                          </div>
                          <div className="grid grid-cols-3 gap-2">
                            <div>
                              <label className="block text-[10.5px] font-semibold text-slate-500 mb-1">Attempts *</label>
                              <select 
                                disabled={caFinal.bothGroups1stAttempt} 
                                value={caFinal.group1Attempts} 
                                onChange={(e) => handleCaFinalChange('group1Attempts', e.target.value)} 
                                className="w-full px-2 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 disabled:bg-slate-100 disabled:text-slate-400 font-medium bg-white cursor-pointer"
                              >
                                {ATTEMPTS.map(a => <option key={a} value={a}>{a}</option>)}
                              </select>
                            </div>
                            <div>
                              <label className="block text-[10.5px] font-semibold text-slate-500 mb-1">Month *</label>
                              <select 
                                value={caFinal.group1Month} 
                                onChange={(e) => handleCaFinalChange('group1Month', e.target.value)} 
                                className="w-full px-2 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 font-medium bg-white cursor-pointer"
                              >
                                <option value="">Month</option>
                                {CA_EXAM_MONTHS.map(m => <option key={m} value={m}>{m}</option>)}
                              </select>
                            </div>
                            <div>
                              <label className="block text-[10.5px] font-semibold text-slate-500 mb-1">Year *</label>
                              <select 
                                value={caFinal.group1Year} 
                                onChange={(e) => handleCaFinalChange('group1Year', e.target.value)} 
                                className="w-full px-2 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 font-medium bg-white cursor-pointer"
                              >
                                <option value="">Year</option>
                                {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
                              </select>
                            </div>
                          </div>
                        </div>

                        {/* Group II */}
                        <div className="bg-white p-3.5 rounded-xl border border-slate-200/80 space-y-2.5 shadow-2xs">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">Group II</span>
                            <span className="text-[10px] text-blue-600 font-semibold bg-blue-50 px-2 py-0.5 rounded">Required</span>
                          </div>
                          <div className="grid grid-cols-3 gap-2">
                            <div>
                              <label className="block text-[10.5px] font-semibold text-slate-500 mb-1">Attempts *</label>
                              <select 
                                disabled={caFinal.bothGroups1stAttempt} 
                                value={caFinal.group2Attempts} 
                                onChange={(e) => handleCaFinalChange('group2Attempts', e.target.value)} 
                                className="w-full px-2 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 disabled:bg-slate-100 disabled:text-slate-400 font-medium bg-white cursor-pointer"
                              >
                                {ATTEMPTS.map(a => <option key={a} value={a}>{a}</option>)}
                              </select>
                            </div>
                            <div>
                              <label className="block text-[10.5px] font-semibold text-slate-500 mb-1">Month *</label>
                              <select 
                                disabled={caFinal.bothGroups1stAttempt} 
                                value={caFinal.group2Month} 
                                onChange={(e) => handleCaFinalChange('group2Month', e.target.value)} 
                                className="w-full px-2 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 disabled:bg-slate-100 disabled:text-slate-400 font-medium bg-white cursor-pointer"
                              >
                                <option value="">Month</option>
                                {CA_EXAM_MONTHS.map(m => <option key={m} value={m}>{m}</option>)}
                              </select>
                            </div>
                            <div>
                              <label className="block text-[10.5px] font-semibold text-slate-500 mb-1">Year *</label>
                              <select 
                                disabled={caFinal.bothGroups1stAttempt} 
                                value={caFinal.group2Year} 
                                onChange={(e) => handleCaFinalChange('group2Year', e.target.value)} 
                                className="w-full px-2 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 disabled:bg-slate-100 disabled:text-slate-400 font-medium bg-white cursor-pointer"
                              >
                                <option value="">Year</option>
                                {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
                              </select>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Ranker & Completion Session & CA Final Percentage & CGPA / Percentage */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 bg-white p-3.5 rounded-xl border border-slate-200/80 shadow-2xs">
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">Ranker *</label>
                          <select 
                            value={caFinal.ranker === 'No' ? 'No Rank' : caFinal.ranker} 
                            onChange={(e) => handleCaFinalChange('ranker', e.target.value)} 
                            className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 font-medium bg-white cursor-pointer"
                          >
                            {RANKER_OPTIONS.map(opt => (
                              <option key={opt} value={opt}>{opt}</option>
                            ))}
                            {caFinal.ranker && !RANKER_OPTIONS.includes(caFinal.ranker) && caFinal.ranker !== 'No' && (
                              <option value={caFinal.ranker}>{caFinal.ranker}</option>
                            )}
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">CA Final Completion Session *</label>
                          <div className="grid grid-cols-2 gap-2">
                            <select 
                              disabled={caFinal.bothGroups1stAttempt} 
                              value={caFinal.completionSessionMonth} 
                              onChange={(e) => handleCaFinalChange('completionSessionMonth', e.target.value)} 
                              className="w-full px-2.5 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 disabled:bg-slate-100 disabled:text-slate-400 font-medium bg-white cursor-pointer"
                            >
                              <option value="">Month</option>
                              {CA_EXAM_MONTHS.map(m => <option key={m} value={m}>{m}</option>)}
                            </select>
                            <select 
                              disabled={caFinal.bothGroups1stAttempt} 
                              value={caFinal.completionSessionYear} 
                              onChange={(e) => handleCaFinalChange('completionSessionYear', e.target.value)} 
                              className="w-full px-2.5 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 disabled:bg-slate-100 disabled:text-slate-400 font-medium bg-white cursor-pointer"
                            >
                              <option value="">Year</option>
                              {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
                            </select>
                          </div>
                        </div>
                        {workStatus === 'fresher' && (
                          <div>
                            <div className="flex items-center justify-between mb-1">
                              <label htmlFor="caFinalPercentage" className="block text-xs font-semibold text-slate-700">
                                CA Final Percentage (%) <span className="text-red-500">*</span>
                              </label>
                            </div>
                            <input
                              type="number"
                              id="caFinalPercentage"
                              name="caFinalPercentage"
                              step="0.01"
                              min="50"
                              max="100"
                              required
                              value={caFinal.percentage || ''}
                              onChange={(e) => {
                                handleCaFinalChange('percentage', e.target.value);
                                if (fieldErrors.caFinalPercentage) setFieldErrors(prev => ({ ...prev, caFinalPercentage: '' }));
                              }}
                              placeholder="e.g. 62.5"
                              className={`w-full px-3 py-2 text-xs border rounded-lg focus:ring-2 focus:ring-blue-500/20 font-medium bg-white outline-none transition-all ${
                                fieldErrors.caFinalPercentage
                                  ? 'border-rose-500 ring-2 ring-rose-500/20 bg-rose-50/20'
                                  : 'border-slate-200'
                              }`}
                            />
                            {fieldErrors.caFinalPercentage && (
                              <p className="mt-1 text-xs font-semibold text-rose-600 flex items-center gap-1 animate-in fade-in slide-in-from-top-1">
                                <AlertCircle size={13} className="shrink-0 text-rose-600" />
                                <span>{fieldErrors.caFinalPercentage}</span>
                              </p>
                            )}
                          </div>
                        )}
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <label htmlFor="cgpaPercentage" className="block text-xs font-semibold text-slate-700">
                              CGPA / Percentage <span className="text-red-500">*</span>
                            </label>
                          </div>
                          <input
                            type="text"
                            id="cgpaPercentage"
                            name="cgpaPercentage"
                            required
                            value={cgpaPercentage}
                            onChange={(e) => {
                              setCgpaPercentage(e.target.value);
                              if (fieldErrors.cgpaPercentage) setFieldErrors(prev => ({ ...prev, cgpaPercentage: '' }));
                            }}
                            placeholder="e.g. 8.5 or 85%"
                            className={`w-full px-3 py-2 text-xs border rounded-lg focus:ring-2 focus:ring-blue-500/20 font-medium bg-white outline-none transition-all ${
                              fieldErrors.cgpaPercentage
                                ? 'border-rose-500 ring-2 ring-rose-500/20 bg-rose-50/20'
                                : 'border-slate-200'
                            }`}
                          />
                          {fieldErrors.cgpaPercentage && (
                            <p className="mt-1 text-xs font-semibold text-rose-600 flex items-center gap-1 animate-in fade-in slide-in-from-top-1">
                              <AlertCircle size={13} className="shrink-0 text-rose-600" />
                              <span>{fieldErrors.cgpaPercentage}</span>
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Resume Upload Dropzone */}
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-xs font-semibold text-slate-700">
                          Upload Resume / CV (PDF or DOCX) <span className="text-red-500">*</span>
                        </label>
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 rounded-full">
                          <Zap size={11} className="text-emerald-600 fill-emerald-600" />
                          Boost shortlists 80%
                        </span>
                      </div>

                      <div
                        id="resumeFile"
                        name="resumeFile"
                        onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
                        onDragLeave={() => setIsDragOver(false)}
                        onDrop={handleDrop}
                        onClick={() => fileInputRef.current?.click()}
                        className={`border-2 border-dashed rounded-2xl p-3.5 cursor-pointer flex items-center justify-between transition-all ${
                          fieldErrors.resumeFile
                            ? 'border-rose-500 bg-rose-50/20 ring-2 ring-rose-500/20'
                            : isDragOver
                            ? 'border-blue-500 bg-blue-50/70'
                            : resumeFile
                            ? 'border-emerald-300 bg-emerald-50/30'
                            : 'border-slate-200 hover:border-slate-300 bg-slate-50/50'
                        }`}
                      >
                        <input
                          type="file"
                          ref={fileInputRef}
                          className="hidden"
                          accept=".pdf,.doc,.docx"
                          onChange={(e) => {
                            if (e.target.files && e.target.files[0]) {
                              processResumeFile(e.target.files[0]);
                            }
                          }}
                        />

                        <div className="flex items-center gap-3 min-w-0">
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                            fieldErrors.resumeFile
                              ? 'bg-rose-100 text-rose-700'
                              : resumeFile
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-blue-50 text-blue-600'
                          }`}>
                            <FileText size={20} />
                          </div>
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-slate-900 truncate">
                              {resumeFile ? resumeFile.name : 'Drag CV here or select file'}
                            </div>
                            <div className="text-[11px] text-slate-500">
                              {resumeFile
                                ? (resumeFile.size < 1024 * 1024
                                    ? `${Math.max(1, Math.round(resumeFile.size / 1024))} KB • Ready to verify`
                                    : `${(resumeFile.size / (1024 * 1024)).toFixed(2)} MB • Ready to verify`)
                                : 'Max 5MB (Direct CA verification engine)'}
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            fileInputRef.current?.click();
                          }}
                          className="px-3.5 py-1.5 bg-white border border-slate-200 hover:border-slate-300 text-slate-700 rounded-lg text-xs font-semibold shadow-2xs transition-colors shrink-0 ml-2"
                        >
                          {resumeFile ? 'Change' : 'Browse'}
                        </button>
                      </div>
                      {fieldErrors.resumeFile && (
                        <p className="mt-1 text-xs font-semibold text-rose-600 flex items-center gap-1 animate-in fade-in slide-in-from-top-1">
                          <AlertCircle size={13} className="shrink-0 text-rose-600" />
                          <span>{fieldErrors.resumeFile}</span>
                        </p>
                      )}
                    </div>
                  </>
                )}

                {/* Primary Action Button */}
                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={isLoading || isUploading || isSubmitting}
                    className="w-full bg-[#0b1c33] hover:bg-[#081424] text-white py-3.5 px-6 rounded-xl font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-slate-900/15 hover:shadow-xl transition-all duration-200 cursor-pointer disabled:opacity-70"
                  >
                    {isUploading ? (
                      <span>Uploading Resume...</span>
                    ) : (isLoading || isSubmitting) ? (
                      <span>Registering Profile...</span>
                    ) : (
                      <>
                        <span>{role === 'candidate' ? 'Create Free Candidate Profile' : 'Create Employer Account'}</span>
                        <ArrowRight size={16} />
                      </>
                    )}
                  </button>
                </div>

                {/* Terms Disclaimer */}
                <div className="pt-2 text-center space-y-1">
                  <p className="text-[11px] text-slate-500">
                    By clicking Create Profile, you agree to our{' '}
                    <Link to="/terms" className="text-blue-600 font-semibold hover:underline">Terms</Link> &{' '}
                    <Link to="/privacy" className="text-blue-600 font-semibold hover:underline">Privacy Policy</Link>.
                  </p>
                  <p className="text-xs text-slate-600 font-medium pt-1">
                    Already registered on Fast Careers?{' '}
                    <Link to="/login" className="text-blue-600 font-bold hover:underline">
                      Sign In here
                    </Link>
                  </p>
                </div>

              </form>
            </div>
          </div>

      {/* ─── Page Footer ─── */}
      <footer className="max-w-7xl mx-auto w-full pt-8 pb-4 border-t border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
        <div className="flex items-center gap-2 font-bold text-slate-800 tracking-wider">
          <ShieldCheck size={18} className="text-blue-600" />
          <span>FAST CAREERS</span>
        </div>
        <p className="text-center sm:text-right text-[11px] text-slate-400">
          © {new Date().getFullYear()} Fast Careers Inc. Premier Chartered Accountant & Financial Leadership Network. All rights reserved.
        </p>
      </footer>
      {/* Industrial Training Application Modal */}
      <IndustrialTrainingModal
        isOpen={industrialModalOpen}
        onClose={() => setIndustrialModalOpen(false)}
      />
    </div>
  );
};
