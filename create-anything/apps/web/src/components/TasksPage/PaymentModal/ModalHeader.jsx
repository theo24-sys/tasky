export function ModalHeader({ selectedPackage, onClose }) {
  return (
    <div
      className={`bg-gradient-to-r ${selectedPackage.color} p-6 text-white flex items-start justify-between`}
    >
      <div>
        <h2 className="text-2xl font-bold mb-1">
          Activate {selectedPackage.title}
        </h2>
        <p className="text-white/80">
          Complete M-Pesa payment to start earning
        </p>
      </div>
      <button
        onClick={onClose}
        className="text-2xl font-bold opacity-70 hover:opacity-100"
      >
        ✕
      </button>
    </div>
  );
}
