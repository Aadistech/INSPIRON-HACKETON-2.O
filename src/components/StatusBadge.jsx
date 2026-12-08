import {
  MousePointerClick,
  CheckCircle2,
  Clock,
  Sparkles,
  XCircle,
  Award,
} from 'lucide-react';

const STATUS_CONFIG = {
  'Clicked Apply': {
    className: 'badge badge--clicked',
    Icon: MousePointerClick,
    hint: 'Click recorded — awaiting student confirmation',
  },
  'Submitted (student-confirmed)': {
    className: 'badge badge--submitted',
    Icon: CheckCircle2,
    hint: 'Confirmed submitted by student',
  },
  'Under Review': {
    className: 'badge badge--review',
    Icon: Clock,
    hint: 'Application under recruiter review',
  },
  Shortlisted: {
    className: 'badge badge--shortlisted',
    Icon: Sparkles,
    hint: 'Shortlisted for next round',
  },
  Rejected: {
    className: 'badge badge--rejected',
    Icon: XCircle,
    hint: 'Application not moving forward',
  },
  Selected: {
    className: 'badge badge--selected',
    Icon: Award,
    hint: 'Offer extended / selected',
  },
};

export default function StatusBadge({ status }) {
  const config = STATUS_CONFIG[status] || {
    className: 'badge badge--clicked',
    Icon: Clock,
    hint: status,
  };
  const { Icon } = config;

  return (
    <span className={config.className} title={config.hint}>
      <Icon size={13} aria-hidden="true" />
      <span>{status}</span>
    </span>
  );
}
