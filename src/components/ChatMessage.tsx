
import React from "react";
import { TaskMessage } from "@/types";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Checkbox } from "@/components/ui/checkbox";
import { useTask } from "@/contexts/TaskContext";
import { cn } from "@/lib/utils";
import { Calendar, Clock, Share2, AlarmClock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

interface ChatMessageProps {
  message: TaskMessage;
}

const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const { toggleTaskComplete } = useTask();
  const isTask = message.isUser && (message.dueDate || message.recurrence);
  
  const handleShare = () => {
    // Em um app real, usaríamos a Web Share API se disponível
    navigator.clipboard.writeText(message.text)
      .then(() => toast.success("Tarefa copiada para a área de transferência"))
      .catch(() => toast.error("Falha ao copiar tarefa"));
  };
  
  const getTimeString = () => {
    try {
      const timestamp = typeof message.timestamp === 'string' 
        ? new Date(message.timestamp) 
        : message.timestamp;
      return formatDistanceToNow(timestamp, { addSuffix: true, locale: ptBR });
    } catch (e) {
      return "recentemente";
    }
  };

  // Verifica se a mensagem é sobre um alarme
  const isAlarmMessage = !message.isUser && message.text.includes("⏰ Alarme configurado");

  if (message.isUser) {
    return (
      <div className="flex justify-end mb-4 group">
        <div className="flex items-start gap-2 max-w-[80%]">
          {isTask && (
            <Checkbox
              checked={message.completed}
              onCheckedChange={() => toggleTaskComplete(message.id)}
              className="mt-3 opacity-0 group-hover:opacity-100 transition-opacity"
            />
          )}
          
          <div className="space-y-1">
            <div className={cn(
              "chat-bubble-user",
              message.completed && "opacity-50 line-through"
            )}>
              {message.text}
              
              {message.notes && (
                <div className="mt-2 text-sm opacity-80 border-t border-white/20 pt-1">
                  {message.notes}
                </div>
              )}
            </div>
            
            <div className="flex items-center justify-end gap-1 text-xs text-muted-foreground">
              {message.dueDate && (
                <span className="flex items-center gap-1">
                  <Calendar className="h-3 w-3" />
                  {new Date(message.dueDate).toLocaleDateString('pt-BR')}
                </span>
              )}
              
              {message.recurrence && (
                <span className="flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {message.recurrence}
                </span>
              )}
              
              <span>{getTimeString()}</span>
            </div>
          </div>
          
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity rounded-full"
            onClick={handleShare}
          >
            <Share2 className="h-4 w-4" />
          </Button>
        </div>
      </div>
    );
  } else {
    return (
      <div className="flex mb-4">
        <div className="space-y-1 max-w-[80%]">
          <div className={cn("chat-bubble-app", isAlarmMessage && "bg-amber-500/20 border-amber-500/30")}>
            {message.text}
            {isAlarmMessage && (
              <div className="mt-2 flex justify-end">
                <AlarmClock className="h-4 w-4 text-amber-500" />
              </div>
            )}
          </div>
          <div className="text-xs text-muted-foreground pl-1">
            {getTimeString()}
          </div>
        </div>
      </div>
    );
  }
};

export default ChatMessage;
