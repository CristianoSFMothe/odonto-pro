"use client";

import { MapPin } from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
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

export interface TimeSlot {
  time: string;
  available: boolean;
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
  const [availableTimeSlots, setAvailableTimeSlots] = useState<TimeSlot[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);

  const [blockedTimes, setBlockedTimes] = useState<string[]>([]);

  const buildTimeSlots = useCallback(
    (blocked: string[]) =>
      (clinic.times || []).map((time) => ({
        time,
        available: !blocked.includes(time),
      })),
    [clinic.times],
  );

  const loadAvailableTimeSlots = useCallback(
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
        const json = await response.json();
        const blocked = Array.isArray(json) ? json : [];
        const finalSlots = buildTimeSlots(blocked);

        setBlockedTimes(blocked);
        setAvailableTimeSlots(finalSlots);
      } catch (err) {
        console.log(err);
        setBlockedTimes([]);
        setAvailableTimeSlots(buildTimeSlots([]));
      } finally {
        setLoadingSlots(false);
      }
    },
    [buildTimeSlots, clinic.id],
  );

  useEffect(() => {
    if (selectedDate) {
      void loadAvailableTimeSlots(selectedDate);
    }
  }, [loadAvailableTimeSlots, selectedDate]);

  useEffect(() => {
    if (!selectedTime) {
      return;
    }

    const stillAvailable = availableTimeSlots.find(
      (slot) => slot.time === selectedTime && slot.available,
    );

    if (!stillAvailable) {
      setSelectedTime("");
    }
  }, [availableTimeSlots, selectedTime]);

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
    await loadAvailableTimeSlots(formData.date);
    form.reset({
      name: "",
      email: "",
      phone: "",
      serviceId: "",
      date: formData.date,
    });
    setSelectedTime("");
  }

  return (
    <div className="flex min-h-screen flex-col">
      <div className="h-32 bg-emerald-500" />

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
                {clinic.address ? clinic.address : "Endereço não informado"}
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
                  ) : availableTimeSlots.length === 0 ? (
                    <p>Nenhum horário disponível</p>
                  ) : (
                    <ScheduleTimeList
                      onSelectTime={(time) => setSelectedTime(time)}
                      clinicTimes={clinic.times}
                      blockedTimes={blockedTimes}
                      availableTimeSlots={availableTimeSlots}
                      selectedTime={selectedTime}
                      selectedDate={selectedDate}
                      requiredSlots={
                        selectedService
                          ? Math.ceil(selectedService.duration / 30)
                          : 1
                      }
                    />
                  )}
                </div>
              </div>
            )}

            {clinic.status ? (
              <Button
                type="submit"
                className="w-full bg-emerald-500 hover:bg-emerald-400"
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
