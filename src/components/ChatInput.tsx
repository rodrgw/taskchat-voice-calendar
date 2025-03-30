
import React, { useState, useEffect } from "react";
import { toast } from "sonner";
import { RecurrenceType } from "@/types";
import { useSpeechRecognition } from "@/hooks/useSpeechRecognition";
import { useTask } from "@/contexts/TaskContext";
import { extractDateFromText } from "@/utils/calendarUtils";

// Import refactored components
import ChatToolbar from "./chat/ChatToolbar";
import NotesInput from "./chat/NotesInput";
import ChatHelp from "./chat/ChatHelp";
import AlarmDialog from "./chat/AlarmDialog";
import ChatInputBox from "./chat/ChatInputBox";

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
  };

  const handleAlarmSubmit = () => {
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

  return (
    <div className="p-4 border-t bg-background/80 backdrop-blur-sm sticky bottom-0">
      <div className="flex flex-col gap-2">
        <ChatToolbar 
          dueDate={dueDate}
          setDueDate={setDueDate}
          recurrence={recurrence}
          setRecurrence={setRecurrence}
          showNotesInput={showNotesInput}
          setShowNotesInput={setShowNotesInput}
          showHelp={showHelp}
          setShowHelp={setShowHelp}
          setShowAlarmDialog={setShowAlarmDialog}
        />
        
        <NotesInput 
          visible={showNotesInput}
          notes={notes}
          onChange={setNotes}
        />
        
        <ChatHelp visible={showHelp} />

        <ChatInputBox
          inputText={inputText}
          setInputText={setInputText}
          isListening={isListening}
          toggleVoiceRecognition={toggleVoiceRecognition}
          handleSubmit={handleSubmit}
        />
        
        <AlarmDialog
          open={showAlarmDialog}
          onOpenChange={setShowAlarmDialog}
          alarmTime={alarmTime}
          alarmLabel={alarmLabel}
          setAlarmTime={setAlarmTime}
          setAlarmLabel={setAlarmLabel}
          onSubmit={handleAlarmSubmit}
        />
      </div>
    </div>
  );
};

export default ChatInput;
