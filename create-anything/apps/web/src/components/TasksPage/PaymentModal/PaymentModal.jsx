import { ModalHeader } from "./ModalHeader";
import { AmountSummary } from "./AmountSummary";
import { MpesaInstructions } from "./MpesaInstructions";
import { ReferenceForm } from "./ReferenceForm";

export function PaymentModal({
  selectedPackage,
  mpesaReference,
  setMpesaReference,
  submitting,
  copiedTill,
  submitError,
  submitSuccess,
  mpesaTill,
  onCopyTill,
  onSubmit,
  onClose,
}) {
  if (!selectedPackage) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <ModalHeader selectedPackage={selectedPackage} onClose={onClose} />

        <div className="p-6 space-y-6">
          <AmountSummary selectedPackage={selectedPackage} />

          <MpesaInstructions
            selectedPackage={selectedPackage}
            mpesaTill={mpesaTill}
            copiedTill={copiedTill}
            onCopyTill={onCopyTill}
          />

          <ReferenceForm
            mpesaReference={mpesaReference}
            setMpesaReference={setMpesaReference}
            submitting={submitting}
            submitError={submitError}
            submitSuccess={submitSuccess}
            onSubmit={onSubmit}
            onClose={onClose}
          />
        </div>
      </div>
    </div>
  );
}
