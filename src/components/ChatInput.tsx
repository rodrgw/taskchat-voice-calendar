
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
import { cn } from "@/lib/utils";
import { CalendarIcon, Mic, MicOff, Send } from "lucide-react";
import { RecurrenceType } from "@/types";
import { useSpeechRecognition } from "@/hooks/useSpeechRecognition";
import { useTask } from "@/contexts/TaskContext";
import { extractDateFromText } from "@/utils/calendarUtils";
import { toast } from "sonner";

const ChatInput: React.FC = () => {
  const [inputText, setInputText] = useState("");
  const [recurrence, setRecurrence] = useState<RecurrenceType>(RecurrenceType.NONE);
  const [dueDate, setDueDate] = useState<Date | undefined>(undefined);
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
      
      // Try to extract date information
      const extractedDate = extractDateFromText(transcript);
      if (extractedDate) {
        setDueDate(extractedDate);
      }
    }
  }, [transcript]);

  useEffect(() => {
    if (error) {
      toast.error(`Speech recognition error: ${error}`);
    }
  }, [error]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!inputText.trim()) return;
    
    addUserMessage(inputText, recurrence !== RecurrenceType.NONE ? recurrence : undefined, dueDate);
    
    // Clear input
    setInputText("");
    setRecurrence(RecurrenceType.NONE);
    setDueDate(undefined);
    
    // Focus back on input
    inputRef.current?.focus();
  };

  const toggleVoiceRecognition = () => {
    if (isListening) {
      stopListening();
    } else {
      if (!hasRecognitionSupport) {
        toast.error("Your browser doesn't support speech recognition");
        return;
      }
      startListening();
    }
  };

  return (
    <form onSubmit={handleSubmit} className="p-4 border-t bg-background sticky bottom-0">
      <div className="flex flex-col gap-2">
        <div className="flex gap-2">
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn(
                  "w-[240px] justify-start text-left font-normal",
                  !dueDate && "text-muted-foreground"
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {dueDate ? format(dueDate, "PPP") : "Set due date"}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0">
              <Calendar
                mode="single"
                selected={dueDate}
                onSelect={setDueDate}
                initialFocus
              />
            </PopoverContent>
          </Popover>

          <Select
            value={recurrence}
            onValueChange={(value) => setRecurrence(value as RecurrenceType)}
          >
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Recurrence" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={RecurrenceType.NONE}>No Recurrence</SelectItem>
              <SelectItem value={RecurrenceType.DAILY}>Daily</SelectItem>
              <SelectItem value={RecurrenceType.WEEKLY}>Weekly</SelectItem>
              <SelectItem value={RecurrenceType.MONTHLY}>Monthly</SelectItem>
              <SelectItem value={RecurrenceType.YEARLY}>Yearly</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex gap-2">
          <Input
            ref={inputRef}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={isListening ? "Listening..." : "Type a task or message..."}
            className="flex-1"
            disabled={isListening}
          />
          
          <Button
            type="button"
            size="icon"
            variant={isListening ? "destructive" : "outline"}
            onClick={toggleVoiceRecognition}
            className={cn(
              "transition-colors",
              isListening && "animate-pulse"
            )}
          >
            {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
          </Button>
          
          <Button type="submit" size="icon">
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </form>
  );
};

export default ChatInput;
