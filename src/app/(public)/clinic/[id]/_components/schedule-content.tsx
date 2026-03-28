"use client";

import Image from "next/image";
import React from "react";
import imgTest from "../../../../../../public/foto1.png";
import { MapPin } from "lucide-react";
import { Prisma } from "@/generated/prisma/client";
import { useAppointmentForm } from "./schedule-form";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { formatPhone } from "@/utils/formatPhone";
import DataTimePick from "./date-pick";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type UserWhiteServiceAndSubscription = Prisma.UserGetPayload<{
  include: {
    subscriptions: true;
    services: true;
  };
}>;

interface ScheduleContentProps {
  clinic: UserWhiteServiceAndSubscription;
}

const ScheduleContent = ({ clinic }: ScheduleContentProps) => {
  const form = useAppointmentForm();
  return (
    <div className="flex min-h-screen flex-col">
      <div className="h-32 bg-emerald-500" />

      <section className="container mx-auto -mt-16 px-4">
        <div className="mx-auto max-w-2xl">
          <article className="flex flex-col items-center">
            <div className="relative bottom-4 mb-8 h-48 w-48 overflow-hidden rounded-full border-white">
              <Image
                src={clinic.image ? clinic.image : imgTest}
                alt="Foto da clinica"
                className="object-cover"
                fill
                priority
                quality={100}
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

      <section className="mx-auto mt-6 w-full max-w-3xl px-4 pb-16 md:pb-24">
        <Form {...form}>
          <form className="space-y-6 rounded-md border bg-white p-6">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem className="my-2">
                  <FormLabel htmlFor="name" className="font-semibold">
                    Nome completo:
                  </FormLabel>

                  <FormControl>
                    <Input id="name" placeholder="Digite seu nome" {...field} />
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
                  <FormLabel htmlFor="email" className="font-semibold">
                    E-mail:
                  </FormLabel>

                  <FormControl>
                    <Input
                      id="email"
                      placeholder="Digite seu e-mail"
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
                  <FormLabel htmlFor="phone" className="font-semibold">
                    Telefone:
                  </FormLabel>

                  <FormControl>
                    <Input
                      {...field}
                      id="phone"
                      placeholder="(xx) xxxxx-xxxx"
                      maxLength={15}
                      onChange={(event) => {
                        const formattedValue = formatPhone(event.target.value);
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
                <FormItem className="flex items-center gap-2 space-y-2">
                  <FormLabel htmlFor="date" className="font-semibold">
                    Data do agendamento:
                  </FormLabel>

                  <FormControl>
                    <DataTimePick
                      initialDate={new Date()}
                      className="w-full rounded border p-2"
                      onChange={(date) => {
                        if (date) {
                          field.onChange(date);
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
                  <FormLabel htmlFor="date" className="font-semibold">
                    Selecione o serviço:
                  </FormLabel>

                  <FormControl>
                    <Select onValueChange={field.onChange}>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione o serviço" />
                      </SelectTrigger>
                      <SelectContent>
                        {clinic.services.map((service) => (
                          <SelectItem key={service.id} value={service.id}>
                            {service.name} ({Math.floor(service.duration / 60)}h{" "}
                            {service.duration % 60}min)
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </form>
        </Form>
      </section>
    </div>
  );
};

export default ScheduleContent;
