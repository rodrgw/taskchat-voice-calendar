
import React from "react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { cn } from "@/lib/utils";
import { 
  CalendarIcon, 
  Paperclip, 
  AlarmClock, 
  HelpCircle,
  Newspaper 
} from "lucide-react";
import { RecurrenceType } from "@/types";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Link } from "react-router-dom";

interface ChatToolbarProps {
  dueDate: Date | undefined;
  setDueDate: (date: Date | undefined) => void;
  recurrence: RecurrenceType;
  setRecurrence: (recurrence: RecurrenceType) => void;
  showNotesInput: boolean;
  setShowNotesInput: (show: boolean) => void;
  showHelp: boolean;
  setShowHelp: (show: boolean) => void;
  setShowAlarmDialog: (show: boolean) => void;
}

const ChatToolbar: React.FC<ChatToolbarProps> = ({
  dueDate,
  setDueDate,
  recurrence,
  setRecurrence,
  showNotesInput,
  setShowNotesInput,
  showHelp,
  setShowHelp,
  setShowAlarmDialog,
}) => {
  return (
    <div className="flex gap-2 flex-wrap">
      <Popover>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            className={cn(
              "justify-start text-left font-normal ios-button",
              !dueDate && "text-muted-foreground"
            )}
          >
            <CalendarIcon className="mr-2 h-4 w-4" />
            {dueDate ? format(dueDate, "PPP", { locale: ptBR }) : "Definir data"}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0">
          <Calendar
            mode="single"
            selected={dueDate}
            onSelect={setDueDate}
            initialFocus
            locale={ptBR}
          />
        </PopoverContent>
      </Popover>

      <Select
        value={recurrence}
        onValueChange={(value) => setRecurrence(value as RecurrenceType)}
      >
        <SelectTrigger className="ios-button">
          <SelectValue placeholder="Recorrência" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={RecurrenceType.NONE}>Sem recorrência</SelectItem>
          <SelectItem value={RecurrenceType.DAILY}>Diária</SelectItem>
          <SelectItem value={RecurrenceType.WEEKLY}>Semanal</SelectItem>
          <SelectItem value={RecurrenceType.MONTHLY}>Mensal</SelectItem>
          <SelectItem value={RecurrenceType.YEARLY}>Anual</SelectItem>
          <SelectItem value={RecurrenceType.CUSTOM}>Personalizada</SelectItem>
        </SelectContent>
      </Select>
      
      <Button 
        type="button" 
        variant="outline" 
        className="ios-button"
        onClick={() => setShowNotesInput(!showNotesInput)}
      >
        <Paperclip className="h-4 w-4 mr-2" />
        Notas
      </Button>

      <Button 
        type="button" 
        variant="outline" 
        className="ios-button"
        onClick={() => setShowAlarmDialog(true)}
      >
        <AlarmClock className="h-4 w-4 mr-2" />
        Alarme
      </Button>

      <Link to="/newsletter">
        <Button 
          type="button" 
          variant="outline" 
          className="ios-button"
        >
          <Newspaper className="h-4 w-4 mr-2" />
          Newsletter
        </Button>
      </Link>
      
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button 
              type="button" 
              variant="outline" 
              className="ios-button"
              onClick={() => setShowHelp(!showHelp)}
            >
              <HelpCircle className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            <p>Ajuda</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    </div>
  );
};

export default ChatToolbar;
