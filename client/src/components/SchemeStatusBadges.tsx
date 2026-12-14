import { STATE_LOCAL_NAME } from '../data/labels';
import { stateLabel } from '../data/catalog';
import type { Scheme, SchemeApplicationStatus } from '../types';

const APPLICATION_STATUS_LABEL: Record<SchemeApplicationStatus, { english: string; local: string }> = {
  open: { english: 'Applications open', local: 'आवेदन खुले हैं' },
  closed: { english: 'Applications closed', local: 'आवेदन बंद हैं' },
  unknown: { english: 'Status not confirmed', local: 'स्थिति की पुष्टि नहीं' },
};

export function SchemeStatusBadges({ scheme }: { scheme: Scheme }) {
  const regionLabel = scheme.stateCode === 'national'
    ? 'National'
    : `State · ${stateLabel(scheme.stateCode)}`;
  const applicationStatus = scheme.applicationStatus ?? 'unknown';

  return (
    <div className="scheme-status-badges" role="group" aria-label="Scheme region and application status">
      <span className="scheme-status-badge scheme-status-badge--region">
        <span>{regionLabel}</span>
        <small>{STATE_LOCAL_NAME[scheme.stateCode]}</small>
      </span>
      <span className={`scheme-status-badge scheme-status-badge--${applicationStatus}`}>
        <span>{APPLICATION_STATUS_LABEL[applicationStatus].english}</span>
        <small>{APPLICATION_STATUS_LABEL[applicationStatus].local}</small>
      </span>
    </div>
  );
}
