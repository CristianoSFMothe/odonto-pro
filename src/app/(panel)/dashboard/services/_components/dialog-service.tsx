"use client";

import {
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export const DialogService = () => {
  return (
    <>
      <DialogHeader>
        <DialogTitle>Novo Serviço</DialogTitle>
        <DialogDescription>
          Adicione um novo serviço para a sua clínica.
        </DialogDescription>
      </DialogHeader>

      <div>
        <h1>CONTEUDO</h1>
      </div>
    </>
  );
};
