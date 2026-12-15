import PolicyPageView from '../components/PolicyPageView';
import { POLICIES, buildPolicyMetadata } from '../../lib/policies';

export const metadata = buildPolicyMetadata(POLICIES.terms);

export default function TermsPage() {
  return <PolicyPageView policyKey="terms" />;
}

