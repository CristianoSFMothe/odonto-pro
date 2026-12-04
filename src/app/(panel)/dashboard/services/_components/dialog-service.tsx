"use client";

import { X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { convertRealToCents } from "@/utils/convertCurrency";

import { createNewService } from "../_actions/create-service";
import { updateService } from "../_actions/update-service";
import {
  DialogServiceFormData,
  useDialogServiceForm,
} from "./dialog-service-form";

interface DialogServiceProps {
  closeModal: () => void;
  serviceId?: string;
  initialValues?: {
    name: string;
    price: string;
    hours: string;
    minutes: string;
  };
}

export const DialogService = ({
  closeModal,
  serviceId,
  initialValues,
}: DialogServiceProps) => {
  const form = useDialogServiceForm({ initialValues: initialValues });
  const [loading, setLoading] = useState(false);

  const onSubmit = async (values: DialogServiceFormData) => {
    setLoading(true);

    const princeInCents = convertRealToCents(values.price);
    const hours = parseInt(values.hours) || 0;
    const minutes = parseInt(values.minutes) || 0;
    const duration = hours * 60 + minutes;

    if (serviceId) {
      await editServiceById({
        serviceId: serviceId,
        name: values.name,
        priceInCents: princeInCents,
        duration: duration,
      });

      return;
    }

    const response = await createNewService({
      name: values.name,
      price: princeInCents,
      duration: duration,
    });

    setLoading(false);

    if (response.error) {
      toast.error(response.error);
      return;
    }

    toast.success("Serviço cadastrado com sucesso!");
    handleCloseModal();
  };

  const handleCloseModal = () => {
    form.reset();
    closeModal();
  };

  const editServiceById = async ({
    serviceId,
    name,
    priceInCents,
    duration,
  }: {
    serviceId: string;
    name: string;
    priceInCents: number;
    duration: number;
  }) => {
    const response = await updateService({
      serviceId: serviceId,
      name: name,
      price: priceInCents,
      duration: duration,
    });

    setLoading(false);

    if (response.error) {
      toast(response.error);
      return;
    }

    toast.success(response.data);
    handleCloseModal();
  };

  const changeCurrency = (event: React.ChangeEvent<HTMLInputElement>) => {
    let { value } = event.target;

    value = value.replace(/\D/g, "");

    if (value) {
      value = (parseInt(value, 10) / 100).toFixed(2);
      value = value.replace(".", ",");
      value = value.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
      value = `R$ ${value}`;
    }

    event.target.value = value;

    form.setValue("price", value);
  };

  return (
    <>
      <DialogHeader>
        <DialogTitle>
          {serviceId ? "Editar serviço" : "Novo Serviço"}
        </DialogTitle>

        <DialogDescription>
          Adicione um novo serviço para a sua clínica.
        </DialogDescription>
      </DialogHeader>

      <Form {...form}>
        <form className="space-y-2" onSubmit={form.handleSubmit(onSubmit)}>
          <div className="flex flex-col">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem className="my-2">
                  <FormLabel className="font-semibold">
                    Nome do serviço:{" "}
                  </FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="Informe o nome do serviço" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="price"
              render={({ field }) => {
                const hasPrice = Boolean(field.value);

                return (
                  <FormItem className="my-2">
                    <FormLabel className="font-semibold">
                      Preço do serviço:{" "}
                    </FormLabel>
                    <div className="relative">
                      <FormControl>
                        <Input
                          {...field}
                          className="pr-10"
                          placeholder="Ex: R$ 100,00"
                          onChange={changeCurrency}
                        />
                      </FormControl>
                      {hasPrice ? (
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                aria-label="Limpar preço"
                                className="absolute right-1 top-1/2 h-7 w-7 -translate-y-1/2 p-0"
                                onClick={() => form.setValue("price", "")}
                                size="icon"
                                type="button"
                                variant="ghost"
                              >
                                <X className="h-4 w-4" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>Limpar preço</p>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      ) : (
                        <Button
                          aria-label="Limpar preço"
                          className="absolute right-1 top-1/2 h-7 w-7 -translate-y-1/2 p-0"
                          disabled
                          size="icon"
                          type="button"
                          variant="ghost"
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                    <FormMessage />
                  </FormItem>
                );
              }}
            />
          </div>

          <p className="font-semibold">Tempo de duração do serviço:</p>
          <div className="grid grid-cols-2 gap-3">
            <FormField
              control={form.control}
              name="hours"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="font-semibold">Horas: </FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="1" min="0" type="number" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="minutes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="font-semibold">Minutos: </FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="0" min="0" type="number" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <Button
            className="w-full font-semibold text-white"
            type="submit"
            disabled={loading}
          >
            {loading
              ? "Cadastrando..."
              : `${serviceId ? "Atualizar Serviço" : "Adicionar serviço"}`}
          </Button>
        </form>
      </Form>
    </>
  );
};
