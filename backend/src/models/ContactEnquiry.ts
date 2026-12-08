import mongoose, { Schema } from 'mongoose';

const enquirySchema = new Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  company: { type: String, default: '' },
  message: { type: String, required: true },
  type: { type: String, enum: ['contact', 'employer'], required: true },
}, { timestamps: true });

enquirySchema.index({ createdAt: -1, _id: -1 });

export default mongoose.model('ContactEnquiry', enquirySchema);
