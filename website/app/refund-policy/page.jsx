import PolicyPageView from '../components/PolicyPageView';
import { POLICIES, buildPolicyMetadata } from '../../lib/policies';

export const metadata = buildPolicyMetadata(POLICIES['refund-policy']);

export default function RefundPolicyPage() {
  return <PolicyPageView policyKey="refund-policy" />;
}

