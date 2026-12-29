import { type FC, useId } from 'react';

type Props = { label: string; value: string; options: { value: string; label: string }[]; onChange: (value: string) => void };

/** One of a few, side by side. */
export const Choice: FC<Props> = ({ label, value, options, onChange }) => {
  const name = useId();
  return (
    <fieldset className="flex flex-wrap gap-1">
      <legend className="sr-only">{label}</legend>
      {options.map((option) => (
        <label key={option.value} className="pill type-14">
          <input
            type="radio"
            name={name}
            value={option.value}
            checked={option.value === value}
            onChange={() => onChange(option.value)}
            className="sr-only"
          />
          {option.label}
        </label>
      ))}
    </fieldset>
  );
};
