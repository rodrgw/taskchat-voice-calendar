
import React, { useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Mic, MicOff, Send } from "lucide-react";
import { cn } from "@/lib/utils";

interface ChatInputBoxProps {
  inputText: string;
  setInputText: (text: string) => void;
  isListening: boolean;
  toggleVoiceRecognition: () => void;
  handleSubmit: (e: React.FormEvent) => void;
}

const ChatInputBox: React.FC<ChatInputBoxProps> = ({
  inputText,
  setInputText,
  isListening,
  toggleVoiceRecognition,
  handleSubmit,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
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
    </form>
  );
};

export default ChatInputBox;
