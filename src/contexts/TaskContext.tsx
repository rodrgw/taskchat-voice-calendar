
import React, { createContext, useContext, useState, useEffect } from "react";
import { TaskMessage, RecurrenceType } from "@/types";
import { toast } from "sonner";
import { v4 as uuidv4 } from "uuid";

interface TaskContextType {
  messages: TaskMessage[];
  addUserMessage: (text: string, recurrence?: RecurrenceType, dueDate?: Date) => void;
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
        text: "Welcome to TaskChat! You can add tasks by typing or using voice commands.",
        isUser: false,
        timestamp: new Date(),
      }
    ];
  });

  useEffect(() => {
    localStorage.setItem("chatMessages", JSON.stringify(messages));
  }, [messages]);

  const addUserMessage = (text: string, recurrence?: RecurrenceType, dueDate?: Date) => {
    const newMessage: TaskMessage = {
      id: uuidv4(),
      text,
      isUser: true,
      timestamp: new Date(),
      recurrence,
      dueDate,
      completed: false,
    };
    
    setMessages((prev) => [...prev, newMessage]);
    
    // Process the message to determine if it's a task
    processUserMessage(text, recurrence, dueDate);
  };

  const processUserMessage = (text: string, recurrence?: RecurrenceType, dueDate?: Date) => {
    // Simple keyword detection to simulate NLP
    const taskKeywords = ["add", "create", "remind", "schedule", "task", "todo", "meeting", "appointment"];
    const containsTaskKeyword = taskKeywords.some(keyword => text.toLowerCase().includes(keyword));
    
    setTimeout(() => {
      if (containsTaskKeyword) {
        addSystemMessage(`✅ Task added: "${text}"`);
        
        if (recurrence && recurrence !== RecurrenceType.NONE) {
          addSystemMessage(`⏰ Set to repeat: ${recurrence}`);
        }
        
        if (dueDate) {
          addSystemMessage(`📅 Due: ${dueDate.toLocaleDateString()} at ${dueDate.toLocaleTimeString()}`);
        }
        
        toast.success("Task created successfully!");
      } else {
        addSystemMessage("I didn't recognize that as a task. Try saying something like 'Add meeting with John tomorrow at 3pm'");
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
  };

  const clearMessages = () => {
    const initialMessage = {
      id: uuidv4(),
      text: "All messages cleared. You can start fresh!",
      isUser: false,
      timestamp: new Date(),
    };
    setMessages([initialMessage]);
    toast.info("All messages cleared");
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
