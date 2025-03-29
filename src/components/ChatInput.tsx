
import React, { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { cn } from "@/lib/utils";
import { CalendarIcon, Mic, MicOff, Send, Paperclip, AlarmClock, HelpCircle } from "lucide-react";
import { RecurrenceType } from "@/types";
import { useSpeechRecognition } from "@/hooks/useSpeechRecognition";
import { useTask } from "@/contexts/TaskContext";
import { extractDateFromText } from "@/utils/calendarUtils";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from "@/components/ui/dialog";
import { TimePickerInput } from "@/components/TimePickerInput";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

const ChatInput: React.FC = () => {
  const [inputText, setInputText] = useState("");
  const [recurrence, setRecurrence] = useState<RecurrenceType>(RecurrenceType.NONE);
  const [dueDate, setDueDate] = useState<Date | undefined>(undefined);
  const [notes, setNotes] = useState<string>("");
  const [showNotesInput, setShowNotesInput] = useState(false);
  const [alarmTime, setAlarmTime] = useState<Date>(new Date());
  const [alarmLabel, setAlarmLabel] = useState<string>("");
  const [showAlarmDialog, setShowAlarmDialog] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  
  const { addUserMessage, addAlarm } = useTask();
  const {
    isListening,
    transcript,
    startListening,
    stopListening,
    hasRecognitionSupport,
    error,
  } = useSpeechRecognition();

  useEffect(() => {
    if (transcript) {
      setInputText(transcript);
      
      // Tentar extrair informações de data do texto
      const extractedDate = extractDateFromText(transcript);
      if (extractedDate) {
        setDueDate(extractedDate);
      }
    }
  }, [transcript]);

  useEffect(() => {
    if (error) {
      toast.error(`Erro de reconhecimento de voz: ${error}`);
    }
  }, [error]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!inputText.trim()) return;
    
    addUserMessage(inputText, recurrence !== RecurrenceType.NONE ? recurrence : undefined, dueDate, notes || undefined);
    
    // Limpar entrada
    setInputText("");
    setRecurrence(RecurrenceType.NONE);
    setDueDate(undefined);
    setNotes("");
    setShowNotesInput(false);
    
    // Focar de volta no input
    inputRef.current?.focus();
  };

  const handleAlarmSubmit = () => {
    if (!alarmTime) {
      toast.error("Por favor, selecione um horário para o alarme");
      return;
    }

    addAlarm(alarmTime, alarmLabel || "Alarme");
    toast.success("Alarme criado com sucesso!");
    setShowAlarmDialog(false);
    setAlarmLabel("");
  };

  const toggleVoiceRecognition = () => {
    if (isListening) {
      stopListening();
    } else {
      if (!hasRecognitionSupport) {
        toast.error("Seu navegador não suporta reconhecimento de voz");
        return;
      }
      startListening();
    }
  };

  const handleTimeChange = (time: Date) => {
    setAlarmTime(time);
  };

  return (
    <form onSubmit={handleSubmit} className="p-4 border-t bg-background/80 backdrop-blur-sm sticky bottom-0">
      <div className="flex flex-col gap-2">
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

          <Dialog open={showAlarmDialog} onOpenChange={setShowAlarmDialog}>
            <DialogTrigger asChild>
              <Button 
                type="button" 
                variant="outline" 
                className="ios-button"
              >
                <AlarmClock className="h-4 w-4 mr-2" />
                Alarme
              </Button>
            </DialogTrigger>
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
                <Button type="button" variant="outline" onClick={() => setShowAlarmDialog(false)}>
                  Cancelar
                </Button>
                <Button type="button" onClick={handleAlarmSubmit}>
                  Criar Alarme
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          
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
        </div>
        
        {showNotesInput && (
          <Input
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Adicionar notas..."
            className="ios-input"
          />
        )}
        
        {showHelp && (
          <div className="bg-accent/30 p-3 rounded-md text-sm backdrop-blur-sm mb-2">
            <p className="font-medium mb-1">Dicas de comandos:</p>
            <ul className="space-y-1 text-muted-foreground">
              <li>• Digite "Alarme 8:30 Reunião" para criar um alarme</li>
              <li>• Digite "Adicionar tarefa: reunião amanhã" para agendar uma tarefa</li>
              <li>• Use os botões para marcar datas e criar alarmes manualmente</li>
            </ul>
          </div>
        )}

        <div className="flex gap-2">
          <Input
            ref={inputRef}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={isListening ? "Ouvindo..." : "Digite uma tarefa, alarme ou mensagem..."}
            className="flex-1 ios-input"
            disabled={isListening}
          />
          
          <Button
            type="button"
            size="icon"
            variant={isListening ? "destructive" : "outline"}
            onClick={toggleVoiceRecognition}
            className={cn(
              "transition-colors ios-button",
              isListening && "animate-pulse"
            )}
          >
            {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
          </Button>
          
          <Button type="submit" size="icon" className="ios-button">
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </form>
  );
};

export default ChatInput;
