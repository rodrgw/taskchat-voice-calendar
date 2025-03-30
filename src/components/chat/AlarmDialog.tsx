
import React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { TimePickerInput } from "@/components/TimePickerInput";
import { toast } from "sonner";

interface AlarmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  alarmTime: Date;
  alarmLabel: string;
  setAlarmTime: (time: Date) => void;
  setAlarmLabel: (label: string) => void;
  onSubmit: () => void;
}

const AlarmDialog: React.FC<AlarmDialogProps> = ({
  open,
  onOpenChange,
  alarmTime,
  alarmLabel,
  setAlarmTime,
  setAlarmLabel,
  onSubmit,
}) => {
  const handleTimeChange = (time: Date) => {
    setAlarmTime(time);
  };

  const handleSubmit = () => {
    if (!alarmTime) {
      toast.error("Por favor, selecione um horário para o alarme");
      return;
    }
    onSubmit();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px] glassmorphism">
        <DialogHeader>
          <DialogTitle>Criar Novo Alarme</DialogTitle>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <label htmlFor="alarm-time" className="text-right col-span-1">
              Horário
            </label>
            <div className="col-span-3">
              <TimePickerInput value={alarmTime} onChange={handleTimeChange} />
            </div>
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <label htmlFor="alarm-label" className="text-right col-span-1">
              Descrição
            </label>
            <Input
              id="alarm-label"
              value={alarmLabel}
              onChange={(e) => setAlarmLabel(e.target.value)}
              placeholder="Descrição do alarme (opcional)"
              className="col-span-3 ios-input"
            />
          </div>
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button type="button" onClick={handleSubmit}>
            Criar Alarme
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default AlarmDialog;
