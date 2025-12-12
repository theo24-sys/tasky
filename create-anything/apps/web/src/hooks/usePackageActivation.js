import { useState } from "react";

export function usePackageActivation() {
  const [selectedPackage, setSelectedPackage] = useState(null);
  const [mpesaReference, setMpesaReference] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [copiedTill, setCopiedTill] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const MPESA_TILL = "4567052";

  const handleCopyTill = () => {
    navigator.clipboard.writeText(MPESA_TILL);
    setCopiedTill(true);
    setTimeout(() => setCopiedTill(false), 2000);
  };

  const handleSubmitActivation = async (e) => {
    e.preventDefault();
    setSubmitError("");
    setSubmitting(true);

    try {
      if (!mpesaReference.trim()) {
        throw new Error("Please enter M-Pesa reference number");
      }

      const userPhone = localStorage.getItem("userPhone");

      const response = await fetch("/api/deposits/activate-package", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone: userPhone,
          packageId: selectedPackage.id,
          amount: selectedPackage.amount,
          mpesaReference: mpesaReference.toUpperCase(),
        }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error);

      setSubmitSuccess(true);
      setMpesaReference("");
      setTimeout(() => {
        setSelectedPackage(null);
        setSubmitSuccess(false);
      }, 3000);
    } catch (err) {
      console.error("Error submitting activation:", err);
      setSubmitError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const openPackageModal = (pkg) => {
    setSelectedPackage(pkg);
    setMpesaReference("");
    setSubmitError("");
  };

  const closePackageModal = () => {
    setSelectedPackage(null);
  };

  return {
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
  };
}
