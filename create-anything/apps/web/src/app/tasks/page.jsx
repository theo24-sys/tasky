"use client";

import Navigation from "@/components/Navigation";
import { useTasksData } from "@/hooks/useTasksData";
import { usePackageActivation } from "@/hooks/usePackageActivation";
import { packages } from "@/data/packages";
import { LoadingState } from "@/components/TasksPage/LoadingState";
import { ErrorState } from "@/components/TasksPage/ErrorState";
import { PageHeader } from "@/components/TasksPage/PageHeader";
import { ActivePackageBanner } from "@/components/TasksPage/ActivePackageBanner";
import { PendingDepositsBanner } from "@/components/TasksPage/PendingDepositsBanner";
import { ErrorBanner } from "@/components/TasksPage/ErrorBanner";
import { InfoBanner } from "@/components/TasksPage/InfoBanner";
import { PackagesGrid } from "@/components/TasksPage/PackagesGrid";
import { BottomCTA } from "@/components/TasksPage/BottomCTA";
import { PaymentModal } from "@/components/TasksPage/PaymentModal/PaymentModal";

export default function TasksPage() {
  const { user, loading, error, activePackage, pendingDeposits, handleLogout } =
    useTasksData();

  const {
    selectedPackage,
    mpesaReference,
    setMpesaReference,
    submitting,
    copiedTill,
    submitError,
    submitSuccess,
    MPESA_TILL,
    handleCopyTill,
    handleSubmitActivation,
    openPackageModal,
    closePackageModal,
  } = usePackageActivation();

  if (loading) {
    return <LoadingState />;
  }

  if (!user) {
    return <ErrorState />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-50 to-white dark:from-[#0A0A0A] dark:via-[#1A1A2E] dark:to-[#0A0A0A]">
      <Navigation user={user} isLoggedIn={true} onLogout={handleLogout} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <PageHeader />

        <ActivePackageBanner activePackage={activePackage} />

        <PendingDepositsBanner pendingDeposits={pendingDeposits} />

        <ErrorBanner error={error} />

        <InfoBanner mpesaTill={MPESA_TILL} />

        <PackagesGrid packages={packages} onActivate={openPackageModal} />

        <BottomCTA />
      </div>

      <PaymentModal
        selectedPackage={selectedPackage}
        mpesaReference={mpesaReference}
        setMpesaReference={setMpesaReference}
        submitting={submitting}
        copiedTill={copiedTill}
        submitError={submitError}
        submitSuccess={submitSuccess}
        mpesaTill={MPESA_TILL}
        onCopyTill={handleCopyTill}
        onSubmit={handleSubmitActivation}
        onClose={closePackageModal}
      />
    </div>
  );
}
