
import React, { createContext, useContext, useState, useEffect } from "react";
import { TaskMessage, RecurrenceType } from "@/types";
import { toast } from "sonner";
import { v4 as uuidv4 } from "uuid";

interface TaskContextType {
  messages: TaskMessage[];
  addUserMessage: (text: string, recurrence?: RecurrenceType, dueDate?: Date, notes?: string) => void;
  addSystemMessage: (text: string) => void;
  toggleTaskComplete: (id: string) => void;
  clearMessages: () => void;
}

const TaskContext = createContext<TaskContextType>({
  messages: [],
  addUserMessage: () => {},
  addSystemMessage: () => {},
  toggleTaskComplete: () => {},
  clearMessages: () => {},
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

  useEffect(() => {
    localStorage.setItem("chatMessages", JSON.stringify(messages));
  }, [messages]);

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
    
    // Processar a mensagem para determinar se é uma tarefa
    processUserMessage(text, recurrence, dueDate, notes);
  };

  const processUserMessage = (text: string, recurrence?: RecurrenceType, dueDate?: Date, notes?: string) => {
    // Detecção simples de palavras-chave para simular NLP
    const taskKeywords = ["adicionar", "criar", "lembrar", "agendar", "tarefa", "compromisso", "reunião", "encontro", "marcar"];
    const containsTaskKeyword = taskKeywords.some(keyword => text.toLowerCase().includes(keyword));
    
    setTimeout(() => {
      if (containsTaskKeyword) {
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
        addSystemMessage("Não reconheci isso como uma tarefa. Tente dizer algo como 'Adicionar reunião com João amanhã às 15h'");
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

  return (
    <TaskContext.Provider
      value={{
        messages,
        addUserMessage,
        addSystemMessage,
        toggleTaskComplete,
        clearMessages,
      }}
    >
      {children}
    </TaskContext.Provider>
  );
};

export const useTask = () => useContext(TaskContext);
