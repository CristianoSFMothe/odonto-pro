"use client";

import { useState, useCallback, useEffect } from "react";
import Image from "next/image";
import imgTest from "../../../../../../public/foto1.png";
import { MapPin } from "lucide-react";
import { useAppointmentForm, AppointmentFormData } from "./schedule-form";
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
import { formatPhone } from "@/utils/formatPhone";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Prisma } from "@/generated/prisma/client";
import DateTimePicker from "./date-pick";
import { Label } from "@/components/ui/label";
import { ScheduleTimeList } from "./schedule-time-list";
import { createAppointment } from "../_actions/create-appointment";
import { toast } from "sonner";

type UserWithServiceAndSubscription = Prisma.UserGetPayload<{
  include: {
    subscription: true;
    services: true;
  };
}>;

interface ScheduleContentProps {
  clinic: UserWithServiceAndSubscription;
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

  const [selectedTime, setSelectedTime] = useState("");
  const [availableTimeSlots, setAvailableTimeSlots] = useState<TimeSlot[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [blockedTimes, setBlockedTimes] = useState<string[]>([]);

  const isSubmitDisabled =
    !watch("name") || !watch("email") || !watch("phone") || !watch("date");

  const normalizeTestId = (value: string) =>
    value
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim()
      .replace(/\s+/g, "-")
      .replace(/[^a-z0-9-]/g, "");

  const fetchBlockedTimes = useCallback(
    async (date: Date): Promise<string[]> => {
      setLoadingSlots(true);

      try {
        const dateString = date.toISOString().split("T")[0];

        const response = await fetch(
          `${process.env.NEXT_PUBLIC_URL}/api/schedule/get-appointments?userId=${clinic.id}&date=${dateString}`,
        );

        const json = await response.json();
        setLoadingSlots(false);

        return json;
      } catch (err) {
        console.log(err);
        setLoadingSlots(false);
        return [];
      }
    },
    [clinic.id],
  );

  useEffect(() => {
    if (selectedDate) {
      fetchBlockedTimes(selectedDate).then((blocked) => {
        setBlockedTimes(blocked);

        const times = clinic.times || [];

        const finalSlots = times.map((time) => ({
          time,
          available: !blocked.includes(time),
        }));

        setAvailableTimeSlots(finalSlots);
      });
    }
  }, [selectedDate, clinic.times, fetchBlockedTimes, selectedTime]);

  const handleRegisterAppointment = async (formData: AppointmentFormData) => {
    if (!selectedTime) return;

    const response = await createAppointment({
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

    toast.success("Agendamento realizado com sucesso!");
    form.reset();
    setSelectedTime("");
  };

  return (
    <div
      className="page-schedule flex min-h-screen flex-col"
      data-testid="page-schedule"
      data-page="schedule"
    >
      <div
        className="banner-schedule h-32 bg-emerald-500"
        data-testid="banner-schedule"
      />

      <section
        className="section-clinic container mx-auto -mt-16 px-4"
        data-testid="section-clinic"
        data-section="clinic"
        aria-label="Informações da clínica"
      >
        <div
          className="clinic-container mx-auto max-w-2xl"
          data-testid="clinic-container"
        >
          <article
            className="clinic-info flex flex-col items-center"
            data-testid="clinic-info"
          >
            <div
              className="clinic-image relative mb-8 h-48 w-48 overflow-hidden rounded-full border-4 border-white"
              data-testid="clinic-image"
            >
              <Image
                src={clinic.image ? clinic.image : imgTest}
                alt="Foto da clinica"
                className="clinic-image-content object-cover"
                data-testid="clinic-image-content"
                fill
              />
            </div>

            <h1
              className="clinic-name mb-2 text-2xl font-bold"
              data-testid="clinic-name"
            >
              {clinic.name}
            </h1>

            <div
              className="clinic-address flex items-center gap-1"
              data-testid="clinic-address"
            >
              <MapPin
                className="clinic-address-icon h-5 w-5"
                data-testid="clinic-address-icon"
                aria-hidden="true"
              />
              <span
                className="clinic-address-text"
                data-testid="clinic-address-text"
              >
                {clinic.address ? clinic.address : "Endereço não informado"}
              </span>
            </div>
          </article>
        </div>
      </section>

      <section
        className="section-schedule-form mx-auto mt-6 w-full max-w-2xl"
        data-testid="section-schedule-form"
        data-section="schedule-form"
        aria-label="Formulário de agendamento"
      >
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleRegisterAppointment)}
            className="form-schedule mx-2 space-y-6 rounded-md border bg-white p-6 shadow-sm"
            data-testid="form-schedule"
            data-status={clinic.status ? "open" : "closed"}
          >
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem
                  className="field-name my-2"
                  data-testid="field-name"
                  data-field="name"
                >
                  <FormLabel
                    className="label-name font-semibold"
                    data-testid="label-name"
                    htmlFor="name"
                  >
                    Nome completo:
                  </FormLabel>
                  <FormControl>
                    <Input
                      id="name"
                      aria-label="Nome completo"
                      aria-describedby="message-name"
                      data-testid="input-name"
                      data-field="name"
                      className="input-name"
                      placeholder="Digite seu nome completo..."
                      {...field}
                    />
                  </FormControl>
                  <FormMessage
                    id="message-name"
                    className="message-name"
                    data-testid="message-name"
                  />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem
                  className="field-email my-2"
                  data-testid="field-email"
                  data-field="email"
                >
                  <FormLabel
                    className="label-email font-semibold"
                    data-testid="label-email"
                    htmlFor="email"
                  >
                    Email:
                  </FormLabel>
                  <FormControl>
                    <Input
                      id="email"
                      aria-label="Email"
                      aria-describedby="message-email"
                      data-testid="input-email"
                      data-field="email"
                      className="input-email"
                      placeholder="Digite seu email..."
                      {...field}
                    />
                  </FormControl>
                  <FormMessage
                    id="message-email"
                    className="message-email"
                    data-testid="message-email"
                  />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="phone"
              render={({ field }) => (
                <FormItem
                  className="field-phone my-2"
                  data-testid="field-phone"
                  data-field="phone"
                >
                  <FormLabel
                    className="label-phone font-semibold"
                    data-testid="label-phone"
                    htmlFor="phone"
                  >
                    Telefone:
                  </FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      id="phone"
                      aria-label="Telefone"
                      aria-describedby="message-phone"
                      data-testid="input-phone"
                      data-field="phone"
                      className="input-phone"
                      placeholder="(XX) XXXXX-XXXX"
                      onChange={(e) => {
                        const formattedValue = formatPhone(e.target.value);
                        field.onChange(formattedValue);
                      }}
                    />
                  </FormControl>
                  <FormMessage
                    id="message-phone"
                    className="message-phone"
                    data-testid="message-phone"
                  />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="date"
              render={({ field }) => (
                <FormItem
                  className="field-date flex items-center gap-2 space-y-1"
                  data-testid="field-date"
                  data-field="date"
                >
                  <FormLabel
                    className="label-date font-semibold"
                    data-testid="label-date"
                  >
                    Data do agendamento:
                  </FormLabel>
                  <FormControl>
                    <DateTimePicker
                      initialDate={new Date()}
                      className="input-date w-full rounded border p-2"
                      data-testid="input-date"
                      aria-label="Data do agendamento"
                      onChange={(date) => {
                        if (date) {
                          field.onChange(date);
                        }
                      }}
                    />
                  </FormControl>
                  <FormMessage
                    className="message-date"
                    data-testid="message-date"
                  />
                </FormItem>
              )}
            />

            <div
              className="schedule-slots-status"
              data-testid="schedule-slots-status"
              data-loading={loadingSlots ? "true" : "false"}
              data-selected-date={selectedDate ? "true" : "false"}
              data-selected-service={selectedServiceId ? "true" : "false"}
              data-blocked-times-count={blockedTimes.length}
              data-available-times-count={availableTimeSlots.length}
              data-selected-time={selectedTime || ""}
              hidden
            />

            <FormField
              control={form.control}
              name="serviceId"
              render={({ field }) => (
                <FormItem
                  className="field-service"
                  data-testid="field-service"
                  data-field="service"
                >
                  <FormLabel
                    className="label-service font-semibold"
                    data-testid="label-service"
                  >
                    Selecione o serviço:
                  </FormLabel>
                  <FormControl>
                    <Select onValueChange={field.onChange}>
                      <SelectTrigger
                        className="select-service"
                        data-testid="select-service"
                        aria-label="Selecione o serviço"
                        data-selected={selectedServiceId ? "true" : "false"}
                      >
                        <SelectValue placeholder="Selecione um serviço" />
                      </SelectTrigger>

                      <SelectContent
                        className="select-service-options"
                        data-testid="select-service-options"
                      >
                        {clinic.services.map((service) => {
                          const normalizedServiceName = normalizeTestId(
                            service.name,
                          );

                          return (
                            <SelectItem
                              key={service.id}
                              value={service.id}
                              className={`service-item service-item-${normalizedServiceName}`}
                              data-testid={`service-item-${normalizedServiceName}`}
                              data-service-id={service.id}
                              data-service-name={normalizedServiceName}
                              data-service-duration={service.duration}
                            >
                              {service.name} -{" "}
                              {Math.floor(service.duration / 60)}h{" "}
                              {service.duration % 60}min
                            </SelectItem>
                          );
                        })}
                      </SelectContent>
                    </Select>
                  </FormControl>
                  <FormMessage
                    className="message-service"
                    data-testid="message-service"
                  />
                </FormItem>
              )}
            />

            {selectedServiceId && (
              <div
                className="field-available-times space-y-2"
                data-testid="field-available-times"
                data-field="available-times"
                data-selected-service={selectedServiceId}
              >
                <Label
                  className="label-available-times font-semibold"
                  data-testid="label-available-times"
                >
                  Horários disponíveis:
                </Label>

                <div
                  className="container-available-times rounded-lg bg-gray-100 p-4"
                  data-testid="container-available-times"
                  data-status={
                    loadingSlots
                      ? "loading"
                      : availableTimeSlots.length === 0
                        ? "empty"
                        : "ready"
                  }
                  data-loading={loadingSlots ? "true" : "false"}
                  data-available-times-count={availableTimeSlots.length}
                  data-blocked-times-count={blockedTimes.length}
                  data-selected-time={selectedTime || ""}
                >
                  {loadingSlots ? (
                    <p
                      className="message-available-times-loading"
                      data-testid="message-available-times-loading"
                      data-status="loading"
                      aria-live="polite"
                    >
                      Carregando horários...
                    </p>
                  ) : availableTimeSlots.length === 0 ? (
                    <p
                      className="message-available-times-empty"
                      data-testid="message-available-times-empty"
                      data-status="empty"
                      aria-live="polite"
                    >
                      Nenhum horário disponível
                    </p>
                  ) : (
                    <div
                      className="list-available-times"
                      data-testid="list-available-times"
                      data-status="ready"
                    >
                      <ScheduleTimeList
                        onSelectTime={(time) => setSelectedTime(time)}
                        clinicTimes={clinic.times}
                        blockedTimes={blockedTimes}
                        availableTimeSlots={availableTimeSlots}
                        selectedTime={selectedTime}
                        selectedDate={selectedDate}
                        requiredSlots={
                          clinic.services.find(
                            (service) => service.id === selectedServiceId,
                          )
                            ? Math.ceil(
                                clinic.services.find(
                                  (service) => service.id === selectedServiceId,
                                )!.duration / 30,
                              )
                            : 1
                        }
                      />
                    </div>
                  )}
                </div>
              </div>
            )}

            {clinic.status ? (
              <Button
                type="submit"
                aria-label="Realizar agendamento"
                data-testid="button-submit-schedule"
                data-disabled={isSubmitDisabled ? "true" : "false"}
                className="button-submit-schedule w-full bg-emerald-500 hover:bg-emerald-400"
                disabled={isSubmitDisabled}
              >
                Realizar agendamento
              </Button>
            ) : (
              <p
                className="message-clinic-closed rounded-md bg-red-500 px-4 py-2 text-center text-white"
                data-testid="message-clinic-closed"
                data-status="closed"
                role="alert"
                aria-live="polite"
              >
                A clinica está fechada nesse momento.
              </p>
            )}
          </form>
        </Form>
      </section>
    </div>
  );
}
