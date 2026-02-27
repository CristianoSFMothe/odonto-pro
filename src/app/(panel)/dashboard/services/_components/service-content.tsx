import React from "react";
import { getAllServices } from "../_data-access/get-all-service";
import { ServiceList } from "./service-list";

interface ServiceContentProps {
  userId: string;
}

const ServiceContent = async ({ userId }: ServiceContentProps) => {
  const service = await getAllServices(userId);

  console.log(service);

  return (
    <div>
      <ServiceList />
    </div>
  );
};

export default ServiceContent;
