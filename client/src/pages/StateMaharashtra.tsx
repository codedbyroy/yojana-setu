import { StateLanding } from '../components/StateLanding';
import type { OpenEligibility } from '../types';

export default function StateMaharashtra({ onCheckEligibility }: { onCheckEligibility: OpenEligibility }) {
  return <StateLanding stateId="maharashtra" onCheckEligibility={onCheckEligibility} />;
}
