import { StateLanding } from '../components/StateLanding';
import type { OpenEligibility } from '../types';

export default function StateRajasthan({ onCheckEligibility }: { onCheckEligibility: OpenEligibility }) {
  return <StateLanding stateId="rajasthan" onCheckEligibility={onCheckEligibility} />;
}
