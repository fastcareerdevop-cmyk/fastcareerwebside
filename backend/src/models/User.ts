import mongoose, { Document, Schema } from 'mongoose';
import bcrypt from 'bcrypt';

export interface IUser extends Document {
  firstName: string;
  lastName: string;
  email: string;
  password?: string;
  role: 'candidate' | 'employer' | 'admin' | 'employee';
  phone?: string;
  phoneNormalized?: string;
  passwordResetOtpHash?: string;
  passwordResetOtpExpires?: Date;
  passwordResetOtpSentAt?: Date;
  passwordResetOtpAttempts?: number;
  passwordResetTokenHash?: string;
  passwordResetTokenExpires?: Date;
  // Candidate specific
  headline?: string;
  resumeUrl?: string;
  linkedinUrl?: string;
  skills?: string[];
  experience?: number;
  profileCompleted?: boolean;
  // Step 1: Personal Details
  personalDetails?: {
    phone?: string;
    alternatePhone?: string;
    currentAddress?: string;
    currentState?: string;
    currentCity?: string;
    permanentAddressSameAsCurrent?: boolean;
    permanentAddress?: string;
    permanentState?: string;
    permanentCity?: string;
    dateOfBirth?: string;
    gender?: 'Male' | 'Female' | 'Other';
    maritalStatus?: string;
    preferredCampusCity?: string;
  };

  // Step 2: CA Portfolio
  caPortfolio?: {
    registrationStep?: number;
    big6Articleship?: string;
    cgpaPercentage?: string;
    isFresherCA?: boolean;
    caInter?: {
      bothGroups1stAttempt?: boolean;
      group1Attempts?: string;
      group1Month?: string;
      group1Year?: string;
      group2Attempts?: string;
      group2Month?: string;
      group2Year?: string;
      ranker?: string;
      completionSessionMonth?: string;
      completionSessionYear?: string;
      percentage?: string;
      cgpaPercentage?: string;
    };
    caFinal?: {
      bothGroups1stAttempt?: boolean;
      group1Attempts?: string;
      group1Month?: string;
      group1Year?: string;
      group2Attempts?: string;
      group2Month?: string;
      group2Year?: string;
      ranker?: string;
      completionSessionMonth?: string;
      completionSessionYear?: string;
      percentage?: string;
      cgpaPercentage?: string;
    };
    articleships?: {
      type?: string;
      firmType?: string;
      firmName?: string;
      city?: string;
      noOfPartners?: string;
      noOfMonths?: string;
    }[];
    articleshipCompletionDate?: string;
    gmcsCompleted?: string;
    big4Articleship?: string;
    industrialTrainee?: string;
    listedCompanyWork?: string;
    natureOfWork?: string;
  };

  // Step 3: Qualifications
  qualifications?: {
    graduation?: {
      completed?: string;
      degree?: string;
      yearOfCompletion?: string;
      percentage?: string;
      college?: string;
      customCollege?: string;
      type?: 'REGULAR' | 'CORRESPONDENCE' | string;
    };
    class12?: {
      percentage?: string;
      year?: string;
      board?: string;
      customBoard?: string;
    };
    class10?: {
      percentage?: string;
      year?: string;
      board?: string;
      customBoard?: string;
    };
  };
  
  // Experience Info
  experienceInfo?: {
    isExperienced?: boolean;
    experienceYears?: string;
    caFinalCompletionYear?: string;
    currentCompanyName?: string;
    currentCTC?: string;
    expectedCTC?: string;
    currentDesignation?: string;
    workProfile?: string;
    noticePeriod?: string;
  };

  // Employer specific
  companyName?: string;
  companyWebsite?: string;
  assignedEmployers?: mongoose.Types.ObjectId[];
  matchPassword(enteredPassword: string): Promise<boolean>;
}

const UserSchema: Schema = new Schema(
  {
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['candidate', 'employer', 'admin', 'employee'], default: 'candidate' },
    phone: { type: String },
    phoneNormalized: { type: String },
    passwordResetOtpHash: { type: String },
    passwordResetOtpExpires: { type: Date },
    passwordResetOtpSentAt: { type: Date },
    passwordResetOtpAttempts: { type: Number, default: 0 },
    passwordResetTokenHash: { type: String },
    passwordResetTokenExpires: { type: Date },
    
    // --- Candidate specific fields ---
    headline: { type: String },
    resumeUrl: { type: String },
    linkedinUrl: { type: String, default: '' },
    skills: [{ type: String }],
    experience: { type: Number },
    profileCompleted: { type: Boolean, default: false },
    
    // Step 1: Personal Details
    personalDetails: {
      phone: { type: String },
      alternatePhone: { type: String },
      currentAddress: { type: String },
      currentState: { type: String },
      currentCity: { type: String },
      permanentAddressSameAsCurrent: { type: Boolean, default: false },
      permanentAddress: { type: String },
      permanentState: { type: String },
      permanentCity: { type: String },
      dateOfBirth: { type: String }, // e.g., 'YYYY-MM-DD'
      gender: { type: String },
      maritalStatus: { type: String },
      preferredCampusCity: { type: String },
    },

    // Step 2: CA Portfolio
    caPortfolio: {
      registrationStep: { type: Number },
      big6Articleship: { type: String },
      cgpaPercentage: { type: String },
      isFresherCA: { type: Boolean, default: false },
      caInter: {
        bothGroups1stAttempt: { type: Boolean, default: false },
        group1Attempts: { type: String },
        group1Month: { type: String },
        group1Year: { type: String },
        group2Attempts: { type: String },
        group2Month: { type: String },
        group2Year: { type: String },
        ranker: { type: String },
        completionSessionMonth: { type: String },
        completionSessionYear: { type: String },
        percentage: { type: String },
        cgpaPercentage: { type: String },
      },
      caFinal: {
        bothGroups1stAttempt: { type: Boolean, default: false },
        group1Attempts: { type: String },
        group1Month: { type: String },
        group1Year: { type: String },
        group2Attempts: { type: String },
        group2Month: { type: String },
        group2Year: { type: String },
        ranker: { type: String },
        completionSessionMonth: { type: String },
        completionSessionYear: { type: String },
        percentage: { type: String },
        cgpaPercentage: { type: String },
      },
      articleships: [{
        type: { type: String },
        firmType: { type: String }, // e.g., Medium, Big4
        firmName: { type: String },
        city: { type: String },
        noOfPartners: { type: String },
        noOfMonths: { type: String },
      }],
      articleshipCompletionDate: { type: String }, // MMM YYYY
      gmcsCompleted: { type: String },
      big4Articleship: { type: String },
      industrialTrainee: { type: String },
      listedCompanyWork: { type: String },
      natureOfWork: { type: String }, // Min 100 words text area
      auditExperience: [{ type: String }],
      communicationSkills: { type: Number },
      aboutMe: { type: String },
    },

    // Step 3: Qualifications
    qualifications: {
      graduation: {
        completed: { type: String },
        degree: { type: String },
        courseName: { type: String },
        yearOfCompletion: { type: String },
        percentage: { type: String },
        college: { type: String },
        customCollege: { type: String },
        type: { type: String },
      },
      class12: {
        percentage: { type: String },
        year: { type: String },
        board: { type: String },
        customBoard: { type: String },
      },
      class10: {
        percentage: { type: String },
        year: { type: String },
        board: { type: String },
        customBoard: { type: String },
      }
    },
    
    // Experience Info
    experienceInfo: {
      isExperienced: { type: Boolean, default: false },
      experienceYears: { type: String },
      caFinalCompletionYear: { type: String },
      currentCompanyName: { type: String },
      currentCTC: { type: String },
      expectedCTC: { type: String },
      currentDesignation: { type: String },
      workProfile: { type: String },
      noticePeriod: { type: String },
    },
    
    // --- Employer specific fields ---
    companyName: { type: String },
    companyWebsite: { type: String },
    assignedEmployers: [{ type: Schema.Types.ObjectId, ref: 'User' }],
  },
  { timestamps: true }
);

UserSchema.index({ email: 1 }, { name: 'email_case_insensitive', collation: { locale: 'en', strength: 2 } });
UserSchema.index({ role: 1, createdAt: -1, _id: -1 });

UserSchema.index(
  { phoneNormalized: 1 },
  { unique: true, partialFilterExpression: { phoneNormalized: { $type: 'string' } } }
);

// Encrypt password before saving
UserSchema.pre<IUser>('save', async function () {
  if (!this.isModified('password')) {
    return;
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password as string, salt);
});

// Match user entered password to hashed password in database
UserSchema.methods.matchPassword = async function (enteredPassword: string) {
  return await bcrypt.compare(enteredPassword, this.password);
};

export default mongoose.model<IUser>('User', UserSchema);
