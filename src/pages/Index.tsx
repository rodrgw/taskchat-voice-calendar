
import { useTheme } from "@/contexts/ThemeContext";
import ChatContainer from "@/components/ChatContainer";
import TaskCalendar from "@/components/TaskCalendar";
import { Button } from "@/components/ui/button";
import { Moon, Sun } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const Index = () => {
  const { theme, toggleTheme } = useTheme();
  const isMobile = useIsMobile();

  return (
    <div className="flex flex-col h-screen bg-background">
      <div className="p-2 flex justify-end items-center bg-background/30 backdrop-blur-sm">
        <Button variant="ghost" size="icon" onClick={toggleTheme} className="rounded-full">
          {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </Button>
      </div>
      
      <Tabs defaultValue="chat" className="flex-1 flex flex-col">
        <TabsList className="mx-auto rounded-full bg-secondary">
          <TabsTrigger value="chat" className="rounded-full px-6">Chat</TabsTrigger>
          <TabsTrigger value="calendar" className="rounded-full px-6">Calendário</TabsTrigger>
        </TabsList>
        
        <TabsContent value="chat" className="flex-1 flex flex-col">
          <ChatContainer />
        </TabsContent>
        
        <TabsContent value="calendar" className="flex-1 p-4">
          <TaskCalendar />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Index;
