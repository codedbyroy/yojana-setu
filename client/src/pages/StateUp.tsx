import { StateLanding } from '../components/StateLanding';
import type { OpenEligibility } from '../types';

export default function StateUp({ onCheckEligibility }: { onCheckEligibility: OpenEligibility }) {
  return <StateLanding stateId="up" onCheckEligibility={onCheckEligibility} />;
}
