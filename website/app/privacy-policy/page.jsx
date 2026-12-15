import PolicyPageView from '../components/PolicyPageView';
import { POLICIES, buildPolicyMetadata } from '../../lib/policies';

export const metadata = buildPolicyMetadata(POLICIES['privacy-policy']);

export default function PrivacyPolicyPage() {
  return <PolicyPageView policyKey="privacy-policy" />;
}

