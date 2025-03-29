
import React, { createContext, useContext, useState, useEffect } from "react";
import { TaskMessage, RecurrenceType, Alarm } from "@/types";
import { toast } from "sonner";
import { v4 as uuidv4 } from "uuid";

interface TaskContextType {
  messages: TaskMessage[];
  alarms: Alarm[];
  addUserMessage: (text: string, recurrence?: RecurrenceType, dueDate?: Date, notes?: string) => void;
  addSystemMessage: (text: string) => void;
  toggleTaskComplete: (id: string) => void;
  clearMessages: () => void;
  addAlarm: (time: Date, label: string) => void;
  removeAlarm: (id: string) => void;
}

const TaskContext = createContext<TaskContextType>({
  messages: [],
  alarms: [],
  addUserMessage: () => {},
  addSystemMessage: () => {},
  toggleTaskComplete: () => {},
  clearMessages: () => {},
  addAlarm: () => {},
  removeAlarm: () => {},
});

export const TaskProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [messages, setMessages] = useState<TaskMessage[]>(() => {
    const savedMessages = localStorage.getItem("chatMessages");
    return savedMessages ? JSON.parse(savedMessages) : [
      {
        id: "initial-1",
        text: "Bem-vindo ao Assistente de Tarefas! Você pode adicionar tarefas digitando ou usando comandos de voz.",
        isUser: false,
        timestamp: new Date(),
      }
    ];
  });

  const [alarms, setAlarms] = useState<Alarm[]>(() => {
    const savedAlarms = localStorage.getItem("alarms");
    return savedAlarms ? JSON.parse(savedAlarms) : [];
  });

  useEffect(() => {
    localStorage.setItem("chatMessages", JSON.stringify(messages));
  }, [messages]);

  useEffect(() => {
    localStorage.setItem("alarms", JSON.stringify(alarms));
  }, [alarms]);

  // Verificar alarmes a cada minuto
  useEffect(() => {
    const checkAlarms = () => {
      const now = new Date();
      alarms.forEach(alarm => {
        const alarmTime = new Date(alarm.time);
        if (!alarm.triggered && 
            now.getHours() === alarmTime.getHours() && 
            now.getMinutes() === alarmTime.getMinutes()) {
          toast.info(`Alarme: ${alarm.label}`, {
            duration: 10000,
          });
          
          // Marcar como acionado
          setAlarms(prev => prev.map(a => 
            a.id === alarm.id ? {...a, triggered: true} : a
          ));
          
          // Tocar som de alarme (opcional)
          const audio = new Audio("/alarm-sound.mp3");
          audio.play().catch(err => console.error("Erro ao tocar som de alarme:", err));
        }
      });
    };

    const interval = setInterval(checkAlarms, 60000); // Verificar a cada minuto
    
    return () => clearInterval(interval);
  }, [alarms]);

  const addUserMessage = (text: string, recurrence?: RecurrenceType, dueDate?: Date, notes?: string) => {
    const newMessage: TaskMessage = {
      id: uuidv4(),
      text,
      isUser: true,
      timestamp: new Date(),
      recurrence,
      dueDate,
      notes,
      completed: false,
    };
    
    setMessages((prev) => [...prev, newMessage]);
    
    // Processar a mensagem para determinar se é uma tarefa ou um alarme
    processUserMessage(text, recurrence, dueDate, notes);
  };

  const processUserMessage = (text: string, recurrence?: RecurrenceType, dueDate?: Date, notes?: string) => {
    // Detecção simples de palavras-chave para simular NLP
    const taskKeywords = ["adicionar", "criar", "lembrar", "agendar", "tarefa", "compromisso", "reunião", "encontro", "marcar"];
    const alarmKeywords = ["alarme", "despertador", "acordar", "despertar", "alerta"];
    
    const containsTaskKeyword = taskKeywords.some(keyword => text.toLowerCase().includes(keyword));
    const containsAlarmKeyword = alarmKeywords.some(keyword => text.toLowerCase().includes(keyword));
    
    // Tenta extrair horários da mensagem (formato simples)
    const timeRegex = /(\d{1,2})[:\h](\d{2})(?:\s*(am|pm|AM|PM))?/;
    const timeMatch = text.match(timeRegex);
    
    setTimeout(() => {
      if (containsAlarmKeyword && timeMatch) {
        // Criar um alarme a partir da mensagem
        let hours = parseInt(timeMatch[1]);
        const minutes = parseInt(timeMatch[2]);
        const period = timeMatch[3]?.toLowerCase();
        
        // Ajustar para formato 24h se necessário
        if (period === 'pm' && hours < 12) {
          hours += 12;
        } else if (period === 'am' && hours === 12) {
          hours = 0;
        }
        
        const now = new Date();
        const alarmTime = new Date();
        alarmTime.setHours(hours, minutes, 0, 0);
        
        // Se o horário já passou hoje, definir para amanhã
        if (alarmTime < now) {
          alarmTime.setDate(alarmTime.getDate() + 1);
        }
        
        // Extrair descrição do alarme
        let alarmLabel = text.replace(/alarme|despertador|acordar|despertar|alerta/gi, '').trim();
        alarmLabel = alarmLabel.replace(timeRegex, '').trim();
        if (!alarmLabel) {
          alarmLabel = "Alarme";
        }
        
        addAlarm(alarmTime, alarmLabel);
        addSystemMessage(`⏰ Alarme configurado para ${alarmTime.toLocaleTimeString('pt-BR')}: ${alarmLabel}`);
        toast.success("Alarme criado com sucesso!");
      } else if (containsTaskKeyword) {
        addSystemMessage(`✅ Tarefa adicionada: "${text}"`);
        
        if (recurrence && recurrence !== RecurrenceType.NONE) {
          addSystemMessage(`⏰ Configurada para repetir: ${recurrence}`);
        }
        
        if (dueDate) {
          addSystemMessage(`📅 Prazo: ${dueDate.toLocaleDateString('pt-BR')} às ${dueDate.toLocaleTimeString('pt-BR')}`);
        }
        
        if (notes) {
          addSystemMessage(`📝 Notas adicionadas à tarefa.`);
        }
        
        toast.success("Tarefa criada com sucesso!");
      } else {
        addSystemMessage("Não reconheci isso como uma tarefa ou alarme. Tente dizer algo como 'Adicionar reunião com João amanhã às 15h' ou 'Alarme para 7:30 acordar'");
      }
    }, 500);
  };

  const addSystemMessage = (text: string) => {
    const newMessage: TaskMessage = {
      id: uuidv4(),
      text,
      isUser: false,
      timestamp: new Date(),
    };
    
    setMessages((prev) => [...prev, newMessage]);
  };

  const toggleTaskComplete = (id: string) => {
    setMessages((prev) =>
      prev.map((message) =>
        message.id === id && message.isUser
          ? { ...message, completed: !message.completed }
          : message
      )
    );
    
    // Encontra a mensagem
    const message = messages.find(m => m.id === id);
    if (message) {
      const newStatus = !message.completed;
      toast.success(newStatus 
        ? `Tarefa concluída: ${message.text}` 
        : `Tarefa reaberta: ${message.text}`
      );
    }
  };

  const clearMessages = () => {
    const initialMessage = {
      id: uuidv4(),
      text: "Todas as mensagens foram apagadas. Você pode começar de novo!",
      isUser: false,
      timestamp: new Date(),
    };
    setMessages([initialMessage]);
    toast.info("Todas as mensagens foram apagadas");
  };

  const addAlarm = (time: Date, label: string) => {
    const newAlarm: Alarm = {
      id: uuidv4(),
      time,
      label,
      triggered: false,
      createdAt: new Date()
    };
    
    setAlarms((prev) => [...prev, newAlarm]);
    addSystemMessage(`⏰ Alarme configurado para ${time.toLocaleTimeString('pt-BR')}: ${label}`);
  };

  const removeAlarm = (id: string) => {
    setAlarms(prev => prev.filter(alarm => alarm.id !== id));
    toast.info("Alarme removido");
  };

  return (
    <TaskContext.Provider
      value={{
        messages,
        alarms,
        addUserMessage,
        addSystemMessage,
        toggleTaskComplete,
        clearMessages,
        addAlarm,
        removeAlarm,
      }}
    >
      {children}
    </TaskContext.Provider>
  );
};

export const useTask = () => useContext(TaskContext);
