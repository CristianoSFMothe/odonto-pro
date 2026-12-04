"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import type { ComponentProps, ReactNode } from "react";
import { type FieldPath, useFormContext, useWatch } from "react-hook-form";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { ClinicProfileFormValues } from "@/lib/clinic-profile-schema";
import { cn } from "@/lib/utils";
import { formatCep } from "@/utils/formatCep";
import { formatCnpj } from "@/utils/formatCnpj";
import { extractPhoneNumber, formatPhone } from "@/utils/formatPhone";

import imgTest from "../../../../../../public/foto1.png";
import { updateProfile } from "../_actions/update-profile";
import type { ProfileUser } from "../_data-access/get-info-user";
import { useProfileForm } from "./profile-form";
import { ProfileBrandEditor } from "./profile-brand-editor";
import { ProfileScheduleEditor } from "./profile-schedule-editor";

const UF_OPTIONS = [
  "AC",
  "AL",
  "AP",
  "AM",
  "BA",
  "CE",
  "DF",
  "ES",
  "GO",
  "MA",
  "MT",
  "MS",
  "MG",
  "PA",
  "PB",
  "PR",
  "PE",
  "PI",
  "RJ",
  "RN",
  "RS",
  "RO",
  "RR",
  "SC",
  "SP",
  "SE",
  "TO",
];

const TIME_ZONE_PREFIXES = [
  "America/Araguaina",
  "America/Bahia",
  "America/Belem",
  "America/Boa_Vista",
  "America/Campo_Grande",
  "America/Cuiaba",
  "America/Eirunepe",
  "America/Fortaleza",
  "America/Maceio",
  "America/Manaus",
  "America/Noronha",
  "America/Porto_Velho",
  "America/Recife",
  "America/Rio_Branco",
  "America/Santarem",
  "America/Sao_Paulo",
];

const TIME_ZONES = Intl.supportedValuesOf("timeZone").filter((zone) =>
  TIME_ZONE_PREFIXES.some((prefix) => zone.startsWith(prefix)),
);

type FormField = FieldPath<ClinicProfileFormValues>;

interface ProfileTextFieldProps extends Omit<
  ComponentProps<typeof Input>,
  "name" | "value" | "onChange"
> {
  name: FormField;
  label: string;
  format?: (value: string) => string;
  wrapperClassName?: string;
}

function ProfileTextField({
  name,
  label,
  format,
  wrapperClassName,
  ...inputProps
}: ProfileTextFieldProps) {
  const { control } = useFormContext<ClinicProfileFormValues>();

  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem className={wrapperClassName}>
          <FormLabel className="font-medium">{label}</FormLabel>
          <FormControl>
            <Input
              {...inputProps}
              name={field.name}
              ref={field.ref}
              onBlur={field.onBlur}
              value={typeof field.value === "string" ? field.value : ""}
              onChange={(event) =>
                field.onChange(
                  format ? format(event.target.value) : event.target.value,
                )
              }
            />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}

interface SectionProps {
  title: string;
  description?: string;
  children: ReactNode;
}

function Section({ title, description, children }: SectionProps) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base">{title}</CardTitle>
        {description && <p className="text-sm text-slate-500">{description}</p>}
      </CardHeader>
      <CardContent className="pt-4">{children}</CardContent>
    </Card>
  );
}

interface ProfileContentProp {
  user: ProfileUser;
}

const ProfileContent = ({ user }: ProfileContentProp) => {
  const router = useRouter();
  const { update } = useSession();

  const form = useProfileForm(user);

  const clinicName = useWatch({ control: form.control, name: "name" });

  const onSubmit = async (values: ClinicProfileFormValues) => {
    const response = await updateProfile({
      ...values,
      phone: extractPhoneNumber(values.phone),
    });

    if (response.error) {
      toast.error(response.error, {
        position: "top-right",
        description: "Ocorreu um erro ao atualizar o perfil. Tente novamente.",
      });
      return;
    }

    toast.success(response.data, {
      position: "top-right",
    });
  };

  const handleLogout = async () => {
    await signOut();
    await update();

    router.replace("/");
  };

  return (
    <div className="mx-auto w-full max-w-5xl">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
            <div className="flex min-w-0 flex-1 flex-col gap-6">
              <Section
                title="Identificação"
                description="Dados legais e de contato da clínica."
              >
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <ProfileTextField
                    name="name"
                    label="Nome da clínica"
                    placeholder="Informe o nome da clínica"
                    wrapperClassName="md:col-span-2"
                  />
                  <ProfileTextField
                    name="legalName"
                    label="Razão social"
                    placeholder="Razão social da clínica"
                  />
                  <ProfileTextField
                    name="cnpj"
                    label="CNPJ"
                    placeholder="00.000.000/0000-00"
                    inputMode="numeric"
                    maxLength={18}
                    format={formatCnpj}
                  />
                  <ProfileTextField
                    name="contactEmail"
                    label="E-mail de contato"
                    type="email"
                    placeholder="contato@clinica.com.br"
                  />
                  <ProfileTextField
                    name="phone"
                    label="Telefone / WhatsApp"
                    placeholder="(xx) xxxxx-xxxx"
                    inputMode="tel"
                    maxLength={15}
                    format={formatPhone}
                  />
                  <ProfileTextField
                    name="responsibleCro"
                    label="Responsável técnico (CRO)"
                    placeholder="CRO-UF 00000"
                  />
                </div>
              </Section>

              <Section
                title="Endereço"
                description="Usado na página pública de agendamento."
              >
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <ProfileTextField
                    name="cep"
                    label="CEP"
                    placeholder="00000-000"
                    inputMode="numeric"
                    maxLength={9}
                    format={formatCep}
                  />
                  <ProfileTextField
                    name="number"
                    label="Número"
                    placeholder="123"
                  />
                  <ProfileTextField
                    name="address"
                    label="Logradouro"
                    placeholder="Rua, avenida..."
                    wrapperClassName="md:col-span-2"
                  />
                  <ProfileTextField
                    name="complement"
                    label="Complemento"
                    placeholder="Sala, andar, bloco"
                  />
                  <ProfileTextField
                    name="neighborhood"
                    label="Bairro"
                    placeholder="Bairro"
                  />
                  <ProfileTextField
                    name="city"
                    label="Cidade"
                    placeholder="Cidade"
                  />
                  <FormField
                    control={form.control}
                    name="state"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-medium">UF</FormLabel>
                        <Select
                          value={field.value}
                          onValueChange={field.onChange}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="UF" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {UF_OPTIONS.map((uf) => (
                              <SelectItem key={uf} value={uf}>
                                {uf}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </Section>

              <Section
                title="Funcionamento semanal"
                description="Cada dia tem seus horários. Use mais de um intervalo para pausas, como almoço."
              >
                <ProfileScheduleEditor control={form.control} />
              </Section>

              <Section
                title="Aparência da página pública"
                description="Cor principal da página de agendamento que seus pacientes veem."
              >
                <ProfileBrandEditor control={form.control} />
              </Section>

              <Section title="Agendamento">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="timeZone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-medium">
                          Fuso horário
                        </FormLabel>
                        <Select
                          value={field.value}
                          onValueChange={field.onChange}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Selecione o fuso horário" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {TIME_ZONES.map((zone) => (
                              <SelectItem key={zone} value={zone}>
                                {zone}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="status"
                    render={({ field }) => (
                      <FormItem className="flex items-center justify-between gap-4 space-y-0 rounded-lg border p-4">
                        <div>
                          <FormLabel className="font-medium">
                            Aceitar agendamentos
                          </FormLabel>
                          <p className="text-sm text-slate-500">
                            Desligado, a página pública mostra a clínica como
                            fechada.
                          </p>
                        </div>
                        <FormControl>
                          <button
                            type="button"
                            role="switch"
                            aria-checked={field.value}
                            aria-label="Aceitar agendamentos"
                            onClick={() => field.onChange(!field.value)}
                            className={cn(
                              "relative h-5 w-9 shrink-0 rounded-full transition-colors",
                              field.value ? "bg-emerald-500" : "bg-slate-300",
                            )}
                          >
                            <span
                              className={cn(
                                "absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white transition-transform",
                                field.value ? "translate-x-4" : "translate-x-0",
                              )}
                            />
                          </button>
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </div>
              </Section>
            </div>

            <aside className="flex w-full shrink-0 flex-col gap-6 lg:w-64">
              <Card>
                <CardContent className="flex flex-col items-center gap-3 p-6 text-center">
                  <div className="relative h-28 w-28 overflow-hidden rounded-full">
                    <Image
                      src={user.image ? user.image : imgTest}
                      alt="Foto da clínica"
                      fill
                      className="object-cover"
                    />
                  </div>
                  <p className="font-semibold">{clinicName}</p>
                </CardContent>
              </Card>

              <Button
                type="button"
                variant="destructive"
                onClick={handleLogout}
              >
                Sair da conta
              </Button>
            </aside>
          </div>

          <div className="flex justify-end">
            <Button
              type="submit"
              className="bg-emerald-500 hover:bg-emerald-400"
            >
              Salvar alterações
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
};

export default ProfileContent;
