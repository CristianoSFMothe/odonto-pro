"use client";

import { useState } from "react";
import DatePicker, { registerLocale } from "react-datepicker";
import { ptBR } from "date-fns/locale/pt-BR";

registerLocale("pt-BR", ptBR);

interface DateTimePickerProps {
  minDate?: Date;
  className?: string;
  initialDate?: Date;
  onChange: (date: Date) => void;
}

const DateTimePicker = ({
  initialDate,
  className,
  minDate,
  onChange,
}: DateTimePickerProps) => {
  const [startDate, setStartDate] = useState(initialDate || new Date());

  const handleChange = (date: Date | null) => {
    if (date) {
      console.log(date);
      setStartDate(date);
      onChange(date);
    }
  };

  return (
    <DatePicker
      className={className}
      selected={startDate}
      locale="pt-BR"
      minDate={minDate ?? new Date()}
      onChange={handleChange}
      dateFormat="dd/MM/yyyy"
    />
  );
};

export default DateTimePicker;
