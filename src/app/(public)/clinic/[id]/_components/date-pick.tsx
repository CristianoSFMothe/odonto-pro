"use client";

import { ptBR } from "date-fns/locale/pt-BR";
import DatePicker, { registerLocale } from "react-datepicker";

registerLocale("pt-BR", ptBR);

interface DateTimePickerProps {
  minDate?: Date;
  className?: string;
  value: Date;
  onChange: (date: Date) => void;
}

const DateTimePicker = ({
  className,
  minDate,
  onChange,
  value,
}: DateTimePickerProps) => {
  const handleChange = (date: Date | null) => {
    if (date) {
      onChange(date);
    }
  };

  return (
    <DatePicker
      className={className}
      selected={value}
      locale="pt-BR"
      minDate={minDate ?? new Date()}
      onChange={handleChange}
      dateFormat="dd/MM/yyyy"
    />
  );
};

export default DateTimePicker;
