import { useState } from 'react';
import { CA_FIRMS } from '../utils/constants';

const OTHER = 'Other';
const FIRMS = CA_FIRMS.filter(firm => firm !== OTHER);

interface FirmNameSelectProps {
  id: string;
  name: string;
  value: string;
  onChange: (firmName: string) => void;
  className: string;
}

/** Firm list with "Other" on top; choosing it opens a text box for the firm name. */
export const FirmNameSelect = ({ id, name, value, onChange, className }: FirmNameSelectProps) => {
  const [otherChosen, setOtherChosen] = useState(false);
  const isOther = otherChosen || (value !== '' && !FIRMS.includes(value));

  const handleSelect = (selected: string) => {
    setOtherChosen(selected === OTHER);
    onChange(selected === OTHER ? '' : selected);
  };

  return (
    <>
      <select
        id={id}
        name={name}
        value={isOther ? OTHER : value}
        onChange={(e) => handleSelect(e.target.value)}
        className={`${className} cursor-pointer`}
      >
        <option value="" disabled>Select Firm Name</option>
        <option value={OTHER}>{OTHER}</option>
        {FIRMS.map(firm => <option key={firm} value={firm}>{firm}</option>)}
      </select>
      {isOther && (
        <input
          type="text"
          aria-label="Enter Firm Name"
          autoComplete="off"
          autoFocus={otherChosen}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Enter Firm Name"
          className={`${className} mt-1.5`}
        />
      )}
    </>
  );
};
