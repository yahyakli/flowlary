import mongoose, { Schema, models, type Model } from 'mongoose';

export interface IMobileAuthCode {
  userId: mongoose.Types.ObjectId;
  codeHash: string;
  stateHash: string;
  codeChallenge: string;
  expiresAt: Date;
}

const mobileAuthCodeSchema = new Schema<IMobileAuthCode>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  codeHash: { type: String, required: true, unique: true },
  stateHash: { type: String, required: true },
  codeChallenge: { type: String, required: true },
  expiresAt: { type: Date, required: true, index: { expires: 0 } },
}, { timestamps: true });

const MobileAuthCode: Model<IMobileAuthCode> = models.MobileAuthCode
  || mongoose.model<IMobileAuthCode>('MobileAuthCode', mobileAuthCodeSchema);

export { MobileAuthCode };
