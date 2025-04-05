
import { useTheme } from "@/contexts/ThemeContext";
import ChatContainer from "@/components/ChatContainer";
import TaskCalendar from "@/components/TaskCalendar";
import { Button } from "@/components/ui/button";
import { Moon, Sun, Calendar as CalendarIcon, Plane } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useState } from "react";

const Index = () => {
  const { theme, toggleTheme } = useTheme();
  const isMobile = useIsMobile();
  const [calendarMode, setCalendarMode] = useState<"regular" | "flights">("regular");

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
          <div className="mb-4 flex justify-center">
            <div className="inline-flex bg-secondary rounded-full p-1">
              <Button
                variant={calendarMode === "regular" ? "default" : "ghost"}
                size="sm"
                className="rounded-full"
                onClick={() => setCalendarMode("regular")}
              >
                <CalendarIcon className="h-4 w-4 mr-1" />
                Calendário
              </Button>
              <Button
                variant={calendarMode === "flights" ? "default" : "ghost"}
                size="sm"
                className="rounded-full"
                onClick={() => setCalendarMode("flights")}
              >
                <Plane className="h-4 w-4 mr-1" />
                Voos
              </Button>
            </div>
          </div>
          <TaskCalendar mode={calendarMode} />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Index;
