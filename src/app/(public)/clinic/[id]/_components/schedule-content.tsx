"use client";

import { MapPin } from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  buildSlotOptions,
  getDaySlots,
  getIntervalsForWeekday,
  SLOT_DURATION_MINUTES,
  timeToMinutes,
} from "@/lib/schedule-slots";
import { buildBrandStyle, DEFAULT_BRAND_COLOR } from "@/lib/brand-theme";
import { formatPhone } from "@/utils/formatPhone";

import imgTest from "../../../../../../public/foto1.png";
import { createNewAppointment } from "../_actions/create-appointment";
import type { ClinicForSchedule } from "../_data-access/get-info-schedule";
import DateTimePicker from "./date-pick";
import { AppointmentFormData, useAppointmentForm } from "./schedule-form";
import { ScheduleTimeList } from "./schedule-time-list";

interface ScheduleContentProps {
  clinic: ClinicForSchedule;
}

function formatClinicAddress(
  clinic: Pick<
    ClinicForSchedule,
    "address" | "number" | "neighborhood" | "city" | "state"
  >,
) {
  const street = [clinic.address, clinic.number].filter(Boolean).join(", ");
  const cityState = [clinic.city, clinic.state].filter(Boolean).join(" - ");
  const parts = [street, clinic.neighborhood, cityState].filter(Boolean);

  return parts.length > 0 ? parts.join(" · ") : null;
}

export function ScheduleContent({ clinic }: ScheduleContentProps) {
  const form = useAppointmentForm();
  const { watch } = form;

  const selectedDate = watch("date");
  const selectedServiceId = watch("serviceId");
  const selectedService = clinic.services.find(
    (service) => service.id === selectedServiceId,
  );

  const [selectedTime, setSelectedTime] = useState("");
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [blockedTimes, setBlockedTimes] = useState<string[]>([]);

  // Slots do dia escolhido, pelos intervalos de atendimento daquele dia da semana
  const daySlots = useMemo(
    () =>
      getDaySlots(
        getIntervalsForWeekday(clinic.openingHours, selectedDate.getDay()),
      ),
    [clinic.openingHours, selectedDate],
  );

  const requiredSlots = selectedService
    ? Math.ceil(selectedService.duration / SLOT_DURATION_MINUTES)
    : 1;

  const slotOptions = useMemo(
    () =>
      buildSlotOptions({
        daySlots,
        blocked: new Set(blockedTimes.map(timeToMinutes)),
        requiredSlots,
        selectedDate,
        now: new Date(),
      }),
    [daySlots, blockedTimes, requiredSlots, selectedDate],
  );

  const loadBlockedTimes = useCallback(
    async (date: Date) => {
      setLoadingSlots(true);

      try {
        const dateString = [
          date.getFullYear(),
          String(date.getMonth() + 1).padStart(2, "0"),
          String(date.getDate()).padStart(2, "0"),
        ].join("-");

        const response = await fetch(
          `/api/schedule/get-appointments?userId=${clinic.id}&date=${dateString}`,
        );
        const json: unknown = await response.json();

        setBlockedTimes(
          Array.isArray(json)
            ? json.filter((item): item is string => typeof item === "string")
            : [],
        );
      } catch (err) {
        console.error(err);
        setBlockedTimes([]);
      } finally {
        setLoadingSlots(false);
      }
    },
    [clinic.id],
  );

  useEffect(() => {
    if (selectedDate) {
      void loadBlockedTimes(selectedDate);
    }
  }, [loadBlockedTimes, selectedDate]);

  useEffect(() => {
    if (!selectedTime) {
      return;
    }

    const option = slotOptions.find((slot) => slot.time === selectedTime);

    if (!option?.enabled) {
      setSelectedTime("");
    }
  }, [slotOptions, selectedTime]);

  async function handleRegisterAppointment(formData: AppointmentFormData) {
    if (!selectedTime) {
      return;
    }

    const response = await createNewAppointment({
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      time: selectedTime,
      date: formData.date,
      serviceId: formData.serviceId,
      clinicId: clinic.id,
    });

    if (response.error) {
      toast.error(response.error);
      return;
    }

    toast.success("Consulta agendada com sucesso!");
    await loadBlockedTimes(formData.date);
    form.reset({
      name: "",
      email: "",
      phone: "",
      serviceId: "",
      date: formData.date,
    });
    setSelectedTime("");
  }

  // Variáveis --brand e --brand-foreground da clínica; os componentes filhos usam bg-brand etc.
  const brandStyle = buildBrandStyle(clinic.brandColor ?? DEFAULT_BRAND_COLOR);

  return (
    <div className="flex min-h-screen flex-col" style={brandStyle}>
      <div className="h-32 bg-brand" />

      <section className="container mx-auto -mt-16 px-4">
        <div className="mx-auto max-w-2xl">
          <article className="flex flex-col items-center">
            <div className="relative mb-8 h-48 w-48 overflow-hidden rounded-full border-4 border-white">
              <Image
                src={clinic.image ? clinic.image : imgTest}
                alt="Foto da clinica"
                className="object-cover"
                fill
              />
            </div>

            <h1 className="mb-2 text-2xl font-bold">{clinic.name}</h1>
            <div className="flex items-center gap-1">
              <MapPin className="h-5 w-5" />
              <span>
                {formatClinicAddress(clinic) ?? "Endereço não informado"}
              </span>
            </div>
          </article>
        </div>
      </section>

      <section className="mx-auto mt-6 w-full max-w-2xl">
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleRegisterAppointment)}
            className="mx-2 space-y-6 rounded-md border bg-white p-6 shadow-sm"
          >
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem className="my-2">
                  <FormLabel className="font-semibold">
                    Nome completo:
                  </FormLabel>
                  <FormControl>
                    <Input
                      id="name"
                      placeholder="Digite seu nome completo..."
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem className="my-2">
                  <FormLabel className="font-semibold">Email:</FormLabel>
                  <FormControl>
                    <Input
                      id="email"
                      placeholder="Digite seu email..."
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="phone"
              render={({ field }) => (
                <FormItem className="my-2">
                  <FormLabel className="font-semibold">Telefone:</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      id="phone"
                      placeholder="(XX) XXXXX-XXXX"
                      onChange={(e) => {
                        const formattedValue = formatPhone(e.target.value);
                        field.onChange(formattedValue);
                      }}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="date"
              render={({ field }) => (
                <FormItem className="flex items-center gap-2 space-y-1">
                  <FormLabel className="font-semibold">
                    Data do agendamento:
                  </FormLabel>
                  <FormControl>
                    <DateTimePicker
                      value={field.value}
                      className="w-full rounded border p-2"
                      onChange={(date) => {
                        if (date) {
                          field.onChange(date);
                          setSelectedTime("");
                        }
                      }}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="serviceId"
              render={({ field }) => (
                <FormItem className="">
                  <FormLabel className="font-semibold">
                    Selecione o serviço:
                  </FormLabel>
                  <FormControl>
                    <Select
                      value={field.value}
                      onValueChange={(value) => {
                        field.onChange(value);
                        setSelectedTime("");
                      }}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione um serviço" />
                      </SelectTrigger>
                      <SelectContent>
                        {clinic.services.map((service) => (
                          <SelectItem key={service.id} value={service.id}>
                            {service.name} - {Math.floor(service.duration / 60)}
                            h {service.duration % 60}min
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {selectedServiceId && (
              <div className="space-y-2">
                <Label className="font-semibold">Horários disponíveis:</Label>
                <div className="rounded-lg bg-gray-100 p-4">
                  {loadingSlots ? (
                    <p>Carregando horários...</p>
                  ) : daySlots.length === 0 ? (
                    <p>A clínica não atende neste dia.</p>
                  ) : (
                    <ScheduleTimeList
                      slots={slotOptions}
                      selectedTime={selectedTime}
                      onSelectTime={(time) => setSelectedTime(time)}
                    />
                  )}
                </div>
              </div>
            )}

            {clinic.status ? (
              <Button
                type="submit"
                className="w-full bg-brand text-brand-foreground hover:opacity-90"
                disabled={
                  !watch("name") ||
                  !watch("email") ||
                  !watch("phone") ||
                  !watch("date") ||
                  !selectedServiceId ||
                  !selectedTime
                }
              >
                Realizar agendamento
              </Button>
            ) : (
              <p className="rounded-md bg-red-500 px-4 py-2 text-center text-white">
                A clinica está fechada nesse momento.
              </p>
            )}
          </form>
        </Form>
      </section>
    </div>
  );
}
