// components/services-ui/ServiceGrid.tsx
import React from "react";
import ServiceCard from "@/app/components/services-ui/ServiceCard";
import type { ServiceRow } from "@/app/lib/servicesData";

type ServiceGridProps = {
  services: ServiceRow[];
};

export default function ServiceGrid({ services }: ServiceGridProps) {
  if (!services.length) {
    return (
      <div className="rounded-lg border border-border bg-white">
        <p className="text-foreground font-medium">No services found</p>
        <p className="mt-1 text-sm text-muted">
          Try a different search term or loosen your filters.
        </p>
      </div>
    );
  }

  return (
    <ul className="flex flex-col gap-20">
      {services.map((svc, index) => (
        <ServiceCard key={svc.id} service={svc} index={index} />
      ))}
    </ul>
  );
}
