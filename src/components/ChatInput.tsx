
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
import { CalendarIcon, Mic, MicOff, Send, Paperclip } from "lucide-react";
import { RecurrenceType } from "@/types";
import { useSpeechRecognition } from "@/hooks/useSpeechRecognition";
import { useTask } from "@/contexts/TaskContext";
import { extractDateFromText } from "@/utils/calendarUtils";
import { toast } from "sonner";

const ChatInput: React.FC = () => {
  const [inputText, setInputText] = useState("");
  const [recurrence, setRecurrence] = useState<RecurrenceType>(RecurrenceType.NONE);
  const [dueDate, setDueDate] = useState<Date | undefined>(undefined);
  const [notes, setNotes] = useState<string>("");
  const [showNotesInput, setShowNotesInput] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  
  const { addUserMessage } = useTask();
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
              <SelectItem value={RecorrenceType.NONE}>Sem recorrência</SelectItem>
              <SelectItem value={RecorrenceType.DAILY}>Diária</SelectItem>
              <SelectItem value={RecorrenceType.WEEKLY}>Semanal</SelectItem>
              <SelectItem value={RecorrenceType.MONTHLY}>Mensal</SelectItem>
              <SelectItem value={RecorrenceType.YEARLY}>Anual</SelectItem>
              <SelectItem value={RecorrenceType.CUSTOM}>Personalizada</SelectItem>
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
        </div>
        
        {showNotesInput && (
          <Input
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Adicionar notas..."
            className="ios-input"
          />
        )}

        <div className="flex gap-2">
          <Input
            ref={inputRef}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={isListening ? "Ouvindo..." : "Digite uma tarefa ou mensagem..."}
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
