'use client';

import { PortalShell } from '@/components/auth/PortalShell';
import { RegisterForm } from '@/features/auth/components/RegisterForm';
import { useTranslations } from "next-intl";

export default function RegisterPage() {
  const tUi = useTranslations();
  return (
    <PortalShell badge="Grievance Portal" backHref="/login">
      <div className="max-w-[460px] mx-auto w-full flex-grow flex flex-col justify-center">
        <div className="text-center mb-8">
          <h2 className="text-4xl font-extrabold text-gray-900 mb-4 tracking-tight">{tUi("auth.createAccount")}</h2>
          <p className="text-gray-500 text-lg font-medium leading-relaxed px-4">{tUi("auth.registerToSubmitAndTrack")}</p>
        </div>
        <RegisterForm />
      </div>
    </PortalShell>
  );
}
