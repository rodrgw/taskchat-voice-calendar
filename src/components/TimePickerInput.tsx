
import React, { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface TimePickerInputProps {
  value: Date;
  onChange: (date: Date) => void;
}

export const TimePickerInput: React.FC<TimePickerInputProps> = ({ value, onChange }) => {
  const [hours, setHours] = useState<string>(String(value.getHours()).padStart(2, '0'));
  const [minutes, setMinutes] = useState<string>(String(value.getMinutes()).padStart(2, '0'));
  const [period, setPeriod] = useState<string>(value.getHours() >= 12 ? "PM" : "AM");

  // Atualiza o horário quando os componentes internos mudam
  useEffect(() => {
    const newDate = new Date(value);
    let hour = parseInt(hours, 10);
    
    // Converter para formato 24h
    if (period === "PM" && hour < 12) {
      hour += 12;
    } else if (period === "AM" && hour === 12) {
      hour = 0;
    }
    
    newDate.setHours(hour);
    newDate.setMinutes(parseInt(minutes, 10));
    newDate.setSeconds(0);
    onChange(newDate);
  }, [hours, minutes, period, value, onChange]);

  // Gerar opções de horas (1-12)
  const hourOptions = Array.from({ length: 12 }, (_, i) => {
    const hour = i + 1;
    return { value: String(hour).padStart(2, '0'), label: String(hour).padStart(2, '0') };
  });

  // Gerar opções de minutos (00-59)
  const minuteOptions = Array.from({ length: 60 }, (_, i) => {
    return { value: String(i).padStart(2, '0'), label: String(i).padStart(2, '0') };
  });

  return (
    <div className="flex items-center gap-2">
      <Select
        value={hours}
        onValueChange={(value) => setHours(value)}
      >
        <SelectTrigger className="w-[70px] ios-button">
          <SelectValue placeholder="Hora" />
        </SelectTrigger>
        <SelectContent className="max-h-[200px]">
          {hourOptions.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      
      <span>:</span>
      
      <Select
        value={minutes}
        onValueChange={(value) => setMinutes(value)}
      >
        <SelectTrigger className="w-[70px] ios-button">
          <SelectValue placeholder="Min" />
        </SelectTrigger>
        <SelectContent className="max-h-[200px]">
          {minuteOptions.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      
      <Select
        value={period}
        onValueChange={(value) => setPeriod(value)}
      >
        <SelectTrigger className="w-[70px] ios-button">
          <SelectValue placeholder="AM/PM" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="AM">AM</SelectItem>
          <SelectItem value="PM">PM</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
};
