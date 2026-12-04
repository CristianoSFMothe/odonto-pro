import React from "react";

import { getAllServices } from "../_data-access/get-all-service";
import { ServiceList } from "./service-list";

interface ServiceContentProps {
  userId: string;
}

const ServiceContent = async ({ userId }: ServiceContentProps) => {
  const services = await getAllServices(userId);

  return (
    <div>
      <ServiceList services={services.data || []} />
    </div>
  );
};

export default ServiceContent;
