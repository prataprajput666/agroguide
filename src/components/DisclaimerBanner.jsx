import { ShieldAlert } from 'lucide-react';

export default function DisclaimerBanner({ t, compact = false }) {
  return (
    <div className="disclaimer-banner" role="note" aria-label={t.disclaimer.title}>
      <ShieldAlert size={18} />
      <div>
        <strong>{t.disclaimer.title}</strong>
        <span>{compact ? t.disclaimer.short : t.disclaimer.full}</span>
      </div>
    </div>
  );
}
