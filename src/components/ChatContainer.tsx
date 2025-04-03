
import React, { useRef, useEffect } from "react";
import ChatMessage from "./ChatMessage";
import ChatInput from "./ChatInput";
import AlarmsList from "./AlarmsList";
import { useTask } from "@/contexts/TaskContext";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import { 
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

const ChatContainer: React.FC = () => {
  const { messages, clearMessages } = useTask();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Scroll para o final quando as mensagens mudarem
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <div className="flex flex-col h-full">
      <div className="flex justify-between items-center p-4 border-b border-border">
        <h2 className="font-semibold text-xl mx-auto">TaskChat</h2>
        
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="ghost" size="sm" className="ios-button absolute right-4">
              <Trash2 className="h-4 w-4 mr-2" />
              Limpar Chat
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent className="glassmorphism">
            <AlertDialogHeader>
              <AlertDialogTitle>Limpar todas as mensagens?</AlertDialogTitle>
              <AlertDialogDescription>
                Isso excluirá todo o histórico de chat e tarefas. Esta ação não pode ser desfeita.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel className="ios-button">Cancelar</AlertDialogCancel>
              <AlertDialogAction onClick={clearMessages} className="ios-button">
                Sim, limpar tudo
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4">
        <AlarmsList />
        
        {messages.map((message) => (
          <ChatMessage key={message.id} message={message} />
        ))}
        <div ref={messagesEndRef} />
      </div>
      
      <ChatInput />
    </div>
  );
};

export default ChatContainer;
