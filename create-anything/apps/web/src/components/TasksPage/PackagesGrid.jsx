import { PackageCard } from "./PackageCard";

export function PackagesGrid({ packages, onActivate }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {packages.map((pkg) => (
        <PackageCard key={pkg.id} pkg={pkg} onActivate={onActivate} />
      ))}
    </div>
  );
}
