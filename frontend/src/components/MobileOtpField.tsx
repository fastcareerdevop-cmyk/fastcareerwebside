import { Input } from './Input';

interface MobileOtpFieldProps {
  value: string;
  onChange: (value: string) => void;
  phoneLastFour: string;
  disabled: boolean;
  onResend: () => void;
}

export function MobileOtpField({ value, onChange, phoneLastFour, disabled, onResend }: MobileOtpFieldProps) {
  return (
    <div className="my-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
      <p className="mb-3 text-sm text-slate-700">Enter the SMS code sent to your mobile number ending in {phoneLastFour}.</p>
      <Input
        id="candidate-mobile-otp"
        name="candidate-mobile-otp"
        label="6-digit mobile OTP"
        inputMode="numeric"
        autoComplete="one-time-code"
        value={value}
        onChange={event => onChange(event.target.value.replace(/\D/g, '').slice(0, 6))}
        disabled={disabled}
        autoFocus
      />
      <button type="button" onClick={onResend} disabled={disabled} className="text-sm font-semibold text-blue-700 hover:underline disabled:opacity-50">
        Resend OTP
      </button>
    </div>
  );
}
