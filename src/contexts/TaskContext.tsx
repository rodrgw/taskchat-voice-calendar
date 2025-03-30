
import React, { createContext, useContext, useState, useEffect } from "react";
import { TaskMessage, RecurrenceType, Alarm } from "@/types";
import { toast } from "sonner";
import { v4 as uuidv4 } from "uuid";
import { isSameDay } from "date-fns";

interface TaskContextType {
  messages: TaskMessage[];
  alarms: Alarm[];
  addUserMessage: (text: string, recurrence?: RecurrenceType, dueDate?: Date, notes?: string) => void;
  addSystemMessage: (text: string) => void;
  toggleTaskComplete: (id: string) => void;
  clearMessages: () => void;
  addAlarm: (time: Date, label: string, recurrence?: RecurrenceType, excludeDates?: Date[]) => void;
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

  useEffect(() => {
    const checkAlarms = () => {
      const now = new Date();
      alarms.forEach(alarm => {
        const alarmTime = new Date(alarm.time);
        
        if (alarm.recurrence) {
          const shouldTriggerRecurring = 
            now.getHours() === alarmTime.getHours() && 
            now.getMinutes() === alarmTime.getMinutes() &&
            (!alarm.lastTriggered || !isSameDay(now, new Date(alarm.lastTriggered)));
          
          const isExcluded = alarm.excludeDates?.some(date => 
            isSameDay(now, new Date(date))
          );

          if (shouldTriggerRecurring && !isExcluded) {
            triggerAlarm(alarm);
            
            setAlarms(prev => prev.map(a => 
              a.id === alarm.id ? {...a, lastTriggered: new Date()} : a
            ));
          }
        } else {
          const shouldTriggerOneTime = 
            !alarm.triggered && 
            now.getHours() === alarmTime.getHours() && 
            now.getMinutes() === alarmTime.getMinutes();
          
          if (shouldTriggerOneTime) {
            triggerAlarm(alarm);
            
            setAlarms(prev => prev.map(a => 
              a.id === alarm.id ? {...a, triggered: true, lastTriggered: new Date()} : a
            ));
          }
        }
      });
    };

    const triggerAlarm = (alarm: Alarm) => {
      toast.info(`Alarme: ${alarm.label}`, {
        duration: 10000,
      });
      
      const audio = new Audio("/alarm-sound.mp3");
      audio.play().catch(err => console.error("Erro ao tocar som de alarme:", err));
    };

    const interval = setInterval(checkAlarms, 60000);
    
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
    
    processUserMessage(text, recurrence, dueDate, notes);
  };

  const processUserMessage = (text: string, recurrence?: RecurrenceType, dueDate?: Date, notes?: string) => {
    const taskKeywords = ["adicionar", "criar", "lembrar", "agendar", "tarefa", "compromisso", "reunião", "encontro", "marcar"];
    const alarmKeywords = ["alarme", "despertador", "acordar", "despertar", "alerta"];
    
    const containsTaskKeyword = taskKeywords.some(keyword => text.toLowerCase().includes(keyword));
    const containsAlarmKeyword = alarmKeywords.some(keyword => text.toLowerCase().includes(keyword));
    
    const recurringAlarmPattern = /alarme.*todos.*(os)?\s*(dias|segundas|terças|quartas|quintas|sextas|sábados|domingos).*(\d{1,2})[:\h](\d{2})/i;
    const timePattern = /(\d{1,2})[:\h](\d{2})(?:\s*(am|pm|AM|PM))?/;
    const dateExclusionPattern = /(menos|exceto|tirando|não).*(dia|data)?\s*(\d{1,2})?\s*(de)?\s*(janeiro|fevereiro|março|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro)?\s*(de)?\s*(\d{4})?/i;
    
    setTimeout(() => {
      if (recurringAlarmPattern.test(text.toLowerCase())) {
        const timeMatch = text.match(timePattern);
        const exclusionMatch = text.match(dateExclusionPattern);
        
        if (timeMatch) {
          let hours = parseInt(timeMatch[1]);
          const minutes = parseInt(timeMatch[2]);
          const period = timeMatch[3]?.toLowerCase();
          
          if (period === 'pm' && hours < 12) {
            hours += 12;
          } else if (period === 'am' && hours === 12) {
            hours = 0;
          }
          
          const now = new Date();
          const alarmTime = new Date();
          alarmTime.setHours(hours, minutes, 0, 0);
          
          let alarmLabel = text.replace(/alarme|todos os dias|diariamente/gi, '').trim();
          alarmLabel = alarmLabel.replace(timePattern, '').trim();
          alarmLabel = alarmLabel.replace(dateExclusionPattern, '').trim();
          
          if (!alarmLabel) {
            alarmLabel = "Alarme diário";
          }
          
          const excludeDates: Date[] = [];
          
          if (exclusionMatch) {
            const day = exclusionMatch[3] ? parseInt(exclusionMatch[3]) : null;
            const monthStr = exclusionMatch[5]?.toLowerCase();
            const year = exclusionMatch[7] ? parseInt(exclusionMatch[7]) : null;
            
            if (day) {
              const exclusionDate = new Date();
              
              const monthMap: {[key: string]: number} = {
                'janeiro': 0, 'fevereiro': 1, 'março': 2, 'abril': 3,
                'maio': 4, 'junho': 5, 'julho': 6, 'agosto': 7,
                'setembro': 8, 'outubro': 9, 'novembro': 10, 'dezembro': 11
              };
              
              if (monthStr && monthMap[monthStr] !== undefined) {
                exclusionDate.setMonth(monthMap[monthStr]);
              }
              
              exclusionDate.setDate(day);
              
              if (year) {
                exclusionDate.setFullYear(year);
              }
              
              excludeDates.push(exclusionDate);
            }
          }
          
          addAlarm(alarmTime, alarmLabel, RecurrenceType.DAILY, excludeDates.length > 0 ? excludeDates : undefined);
          
          let confirmMessage = `⏰ Alarme diário configurado para ${alarmTime.getHours()}:${alarmTime.getMinutes().toString().padStart(2, '0')}: ${alarmLabel}`;
          
          if (excludeDates.length > 0) {
            const excludeDateStr = excludeDates.map(date => 
              `${date.getDate()} de ${new Intl.DateTimeFormat('pt-BR', { month: 'long' }).format(date)} de ${date.getFullYear()}`
            ).join(', ');
            
            confirmMessage += `\n(Este alarme não tocará em: ${excludeDateStr})`;
          }
          
          addSystemMessage(confirmMessage);
          toast.success("Alarme recorrente criado com sucesso!");
          return;
        }
      }
      
      if (containsAlarmKeyword) {
        const timeMatch = text.match(timePattern);
        if (timeMatch) {
          let hours = parseInt(timeMatch[1]);
          const minutes = parseInt(timeMatch[2]);
          const period = timeMatch[3]?.toLowerCase();
          
          if (period === 'pm' && hours < 12) {
            hours += 12;
          } else if (period === 'am' && hours === 12) {
            hours = 0;
          }
          
          const now = new Date();
          const alarmTime = new Date();
          alarmTime.setHours(hours, minutes, 0, 0);
          
          addAlarm(alarmTime, text.replace(/alarme|despertador|acordar|despertar|alerta/gi, '').trim(), undefined, undefined);
          addSystemMessage(`⏰ Alarme configurado para ${alarmTime.toLocaleTimeString('pt-BR')}: ${text.replace(/alarme|despertador|acordar|despertar|alerta/gi, '').trim()}`);
          toast.success("Alarme criado com sucesso!");
        } else {
          addSystemMessage("Não consegui entender a hora do alarme. Tente dizer algo como 'Alarme para 7:30 acordar'");
        }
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

  const addAlarm = (time: Date, label: string, recurrence?: RecurrenceType, excludeDates?: Date[]) => {
    const newAlarm: Alarm = {
      id: uuidv4(),
      time,
      label,
      triggered: false,
      createdAt: new Date(),
      recurrence,
      excludeDates
    };
    
    setAlarms((prev) => [...prev, newAlarm]);

    let message = `⏰ Alarme configurado para ${time.toLocaleTimeString('pt-BR')}: ${label}`;
    
    if (recurrence) {
      message = `⏰ Alarme ${recurrence.toLowerCase()} configurado para ${time.getHours()}:${time.getMinutes().toString().padStart(2, '0')}: ${label}`;
      
      if (excludeDates && excludeDates.length > 0) {
        const excludeDateStr = excludeDates.map(date => 
          `${date.getDate()} de ${new Intl.DateTimeFormat('pt-BR', { month: 'long' }).format(date)} de ${date.getFullYear()}`
        ).join(', ');
        
        message += `\n(Este alarme não tocará em: ${excludeDateStr})`;
      }
    }
    
    addSystemMessage(message);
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
