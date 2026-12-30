'use client';

import { PortalShell } from '@/components/auth/PortalShell';
import { ResetPasswordForm } from '@/features/auth/components/ResetPasswordForm';

export default function ResetPasswordPage() {
  return (
    <PortalShell badge="Access to Grievance" backHref="/login">
      <ResetPasswordForm />
    </PortalShell>
  );
}
