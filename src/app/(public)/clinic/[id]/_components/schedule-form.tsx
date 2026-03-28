"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";

export const appointmentSchema = z.object({
  name: z.string().trim().min(1, { message: "O nome é obrigatório" }),
  email: z
    .email({ message: "O email é invalido" })
    .min(1, { message: "O email é obrigatório" })
    .trim(),
  phone: z.string().trim().min(1, { message: "O telefone é obrigatório" }),
  date: z.date(),
  serviceId: z.string().trim().min(1, { message: "O serviço é obrigatório" }),
});

export type AppointmentFormData = z.infer<typeof appointmentSchema>;

export const useAppointmentForm = () => {
  return useForm<AppointmentFormData>({
    resolver: zodResolver(appointmentSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      date: new Date(),
      serviceId: "",
    },
  });
};
