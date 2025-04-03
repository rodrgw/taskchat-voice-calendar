
import React from "react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { 
  Paperclip, 
  AlarmClock, 
  HelpCircle 
} from "lucide-react";
import { RecurrenceType } from "@/types";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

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
