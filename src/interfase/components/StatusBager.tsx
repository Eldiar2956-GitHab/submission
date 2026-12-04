import { STATUS_RANK } from './statusRun';

function statusClass(status: string): string {
  return Object.prototype.hasOwnProperty.call(STATUS_RANK, status)
    ? `status-${status}`
    : 'status-other';
}

function getStatusLabel(status: string): string {
  switch (status) {
    case 'released':
      return 'Available today';
    case 'beta':
      return 'Beta';
    case 'in_development':
      return 'In development';
    case 'archived':
      return 'Archived';
    default:
      return status;
  }
}

export default function StatusBadge({ status, note }: { status: string; note?: string | null }) {
  return (
    <div className="status-line">
      <span className={`badge ${statusClass(status)}`} dir="auto">
        <span className="status-dot" aria-hidden="true" />
        {getStatusLabel(status)}
      </span>
      {note && (
        <span className="status-note" dir="auto">
          {note}
        </span>
      )}
    </div>
  );
}
