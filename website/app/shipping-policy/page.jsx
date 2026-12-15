import PolicyPageView from '../components/PolicyPageView';
import { POLICIES, buildPolicyMetadata } from '../../lib/policies';

export const metadata = buildPolicyMetadata(POLICIES['shipping-policy']);

export default function ShippingPolicyPage() {
  return <PolicyPageView policyKey="shipping-policy" />;
}

