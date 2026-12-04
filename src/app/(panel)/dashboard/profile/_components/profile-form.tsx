"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import {
  type ClinicProfileFormValues,
  clinicProfileSchema,
} from "@/lib/clinic-profile-schema";
import { DEFAULT_BRAND_COLOR } from "@/lib/brand-theme";
import { formatCep } from "@/utils/formatCep";
import { formatCnpj } from "@/utils/formatCnpj";
import { formatPhone } from "@/utils/formatPhone";

import type { ProfileUser } from "../_data-access/get-info-user";

const DEFAULT_INTERVAL = { startTime: "08:00", endTime: "12:00" };

export function buildProfileFormDefaults(
  user: ProfileUser,
): ClinicProfileFormValues {
  return {
    name: user.name ?? "",
    legalName: user.legalName ?? "",
    cnpj: formatCnpj(user.cnpj ?? ""),
    responsibleCro: user.responsibleCro ?? "",
    contactEmail: user.contactEmail ?? "",
    phone: formatPhone(user.phone ?? ""),
    cep: formatCep(user.cep ?? ""),
    address: user.address ?? "",
    number: user.number ?? "",
    complement: user.complement ?? "",
    neighborhood: user.neighborhood ?? "",
    city: user.city ?? "",
    state: user.state ?? "",
    status: user.status,
    timeZone: user.timeZone ?? "",
    brandColor: user.brandColor ?? DEFAULT_BRAND_COLOR,
    schedule: Array.from({ length: 7 }, (_, weekday) => {
      const intervals = user.openingHours
        .filter((hour) => hour.weekday === weekday)
        .map((hour) => ({ startTime: hour.startTime, endTime: hour.endTime }));

      return {
        weekday,
        enabled: intervals.length > 0,
        intervals: intervals.length > 0 ? intervals : [DEFAULT_INTERVAL],
      };
    }),
  };
}

export function useProfileForm(user: ProfileUser) {
  return useForm<ClinicProfileFormValues>({
    resolver: zodResolver(clinicProfileSchema),
    defaultValues: buildProfileFormDefaults(user),
  });
}
