import PolicyPageView from '../components/PolicyPageView';
import { POLICIES, buildPolicyMetadata } from '../../lib/policies';

export const metadata = buildPolicyMetadata(POLICIES.contact);

export default function ContactPage() {
  return <PolicyPageView policyKey="contact" />;
}

