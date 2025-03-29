
import React from "react";
import { TaskMessage } from "@/types";
import { formatDistanceToNow } from "date-fns";
import { Checkbox } from "@/components/ui/checkbox";
import { useTask } from "@/contexts/TaskContext";
import { cn } from "@/lib/utils";
import { Check, Share2, Calendar, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

interface ChatMessageProps {
  message: TaskMessage;
}

const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const { toggleTaskComplete } = useTask();
  const isTask = message.isUser && (message.dueDate || message.recurrence);
  
  const handleShare = () => {
    // In a real app, we'd use the Web Share API if available
    navigator.clipboard.writeText(message.text)
      .then(() => toast.success("Task copied to clipboard"))
      .catch(() => toast.error("Failed to copy task"));
  };
  
  const getTimeString = () => {
    try {
      const timestamp = typeof message.timestamp === 'string' 
        ? new Date(message.timestamp) 
        : message.timestamp;
      return formatDistanceToNow(timestamp, { addSuffix: true });
    } catch (e) {
      return "recently";
    }
  };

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
            </div>
            
            <div className="flex items-center justify-end gap-1 text-xs text-muted-foreground">
              {message.dueDate && (
                <span className="flex items-center gap-1">
                  <Calendar className="h-3 w-3" />
                  {new Date(message.dueDate).toLocaleDateString()}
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
            className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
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
          <div className="chat-bubble-app">
            {message.text}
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
