/**
 * Small accessible form primitives shared by the checklist.
 */
import type { ReactNode } from 'react';
import type { Lang, YesNoUnknown } from '../core/types';
import { formatKrw, t } from '../core/i18n';

interface FieldRowProps {
  label: string;
  help?: string;
  htmlFor?: string;
  children: ReactNode;
}

export function FieldRow({ label, help, htmlFor, children }: FieldRowProps) {
  return (
    <div className="field">
      <div className="field-text">
        <label htmlFor={htmlFor}>{label}</label>
        {help ? <p className="field-help">{help}</p> : null}
      </div>
      <div className="field-control">{children}</div>
    </div>
  );
}

interface YesNoUnknownProps {
  id: string;
  lang: Lang;
  label: string;
  help?: string;
  value: YesNoUnknown;
  onChange: (value: YesNoUnknown) => void;
}

const YNU: YesNoUnknown[] = ['yes', 'no', 'unknown'];

export function YesNoUnknownField({ id, lang, label, help, value, onChange }: YesNoUnknownProps) {
  return (
    <FieldRow label={label} help={help} htmlFor={id}>
      <div className="segmented" id={id} role="radiogroup" aria-label={label}>
        {YNU.map((option) => (
          <button
            type="button"
            key={option}
            role="radio"
            aria-checked={value === option}
            className={`seg-btn seg-${option}${value === option ? ' is-on' : ''}`}
            data-value={option}
            onClick={() => onChange(option)}
          >
            {t(lang, `common.${option}`)}
          </button>
        ))}
      </div>
    </FieldRow>
  );
}

interface SelectOption {
  value: string;
  label: string;
}

interface SelectFieldProps {
  id: string;
  label: string;
  help?: string;
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
}

export function SelectField({ id, label, help, value, options, onChange }: SelectFieldProps) {
  return (
    <FieldRow label={label} help={help} htmlFor={id}>
      <select id={id} className="select" value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </FieldRow>
  );
}

interface ToggleYesNoProps {
  id: string;
  lang: Lang;
  label: string;
  help?: string;
  value: boolean;
  onChange: (value: boolean) => void;
}

export function ToggleYesNoField({ id, lang, label, help, value, onChange }: ToggleYesNoProps) {
  return (
    <FieldRow label={label} help={help} htmlFor={id}>
      <div className="segmented segmented-2" id={id} role="radiogroup" aria-label={label}>
        <button
          type="button"
          role="radio"
          aria-checked={value}
          className={`seg-btn seg-yes${value ? ' is-on' : ''}`}
          onClick={() => onChange(true)}
        >
          {t(lang, 'common.yes')}
        </button>
        <button
          type="button"
          role="radio"
          aria-checked={!value}
          className={`seg-btn seg-no${!value ? ' is-on' : ''}`}
          onClick={() => onChange(false)}
        >
          {t(lang, 'common.no')}
        </button>
      </div>
    </FieldRow>
  );
}

interface NumberFieldProps {
  id: string;
  lang: Lang;
  label: string;
  help?: string;
  value: number;
  onChange: (value: number) => void;
  placeholder?: string;
}

export function NumberField({ id, lang, label, help, value, onChange, placeholder = '0' }: NumberFieldProps) {
  return (
    <FieldRow label={label} help={help} htmlFor={id}>
      <div className="number-wrap">
        <input
          id={id}
          className="number-input"
          type="number"
          inputMode="numeric"
          min={0}
          step={100000}
          placeholder={placeholder}
          value={value === 0 ? '' : value}
          onChange={(e) => {
            const n = e.target.value === '' ? 0 : Number(e.target.value);
            onChange(Number.isFinite(n) ? Math.max(0, Math.round(n)) : 0);
          }}
        />
        <span className="number-preview" aria-live="polite">
          {value > 0 ? formatKrw(lang, value) : placeholder === '0' ? '—' : ''}
        </span>
      </div>
    </FieldRow>
  );
}

interface DateFieldProps {
  id: string;
  label: string;
  help?: string;
  value: string;
  onChange: (value: string) => void;
}

export function DateField({ id, label, help, value, onChange }: DateFieldProps) {
  return (
    <FieldRow label={label} help={help} htmlFor={id}>
      <input
        id={id}
        className="date-input"
        type="date"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </FieldRow>
  );
}
