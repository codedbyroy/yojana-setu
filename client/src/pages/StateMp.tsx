import { StateLanding } from '../components/StateLanding';
import type { OpenEligibility } from '../types';

export default function StateMp({ onCheckEligibility }: { onCheckEligibility: OpenEligibility }) {
  return <StateLanding stateId="mp" onCheckEligibility={onCheckEligibility} />;
}
