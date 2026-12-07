import { StateLanding } from '../components/StateLanding';
import type { OpenEligibility } from '../types';

export default function StateBihar({ onCheckEligibility }: { onCheckEligibility: OpenEligibility }) {
  return <StateLanding stateId="bihar" onCheckEligibility={onCheckEligibility} />;
}
