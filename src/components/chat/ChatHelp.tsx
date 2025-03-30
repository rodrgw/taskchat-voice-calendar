
import React from "react";

interface ChatHelpProps {
  visible: boolean;
}

const ChatHelp: React.FC<ChatHelpProps> = ({ visible }) => {
  if (!visible) return null;
  
  return (
    <div className="bg-accent/30 p-3 rounded-md text-sm backdrop-blur-sm mb-2">
      <p className="font-medium mb-1">Dicas de comandos:</p>
      <ul className="space-y-1 text-muted-foreground">
        <li>• Digite "Alarme 8:30 Reunião" para criar um alarme</li>
        <li>• Digite "Adicionar tarefa: reunião amanhã" para agendar uma tarefa</li>
        <li>• Use os botões para marcar datas e criar alarmes manualmente</li>
      </ul>
    </div>
  );
};

export default ChatHelp;
