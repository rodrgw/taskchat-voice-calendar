
import { useTheme } from "@/contexts/ThemeContext";
import ChatContainer from "@/components/ChatContainer";
import TaskCalendar from "@/components/TaskCalendar";
import { Button } from "@/components/ui/button";
import { Moon, Sun, Newspaper } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Link } from "react-router-dom";

const Index = () => {
  const { theme, toggleTheme } = useTheme();
  const isMobile = useIsMobile();

  if (isMobile) {
    return (
      <div className="flex flex-col h-screen">
        <div className="p-2 flex justify-between items-center">
          <Link to="/newsletter">
            <Button variant="ghost" size="icon" className="rounded-full">
              <Newspaper className="h-5 w-5" />
            </Button>
          </Link>
          <Button variant="ghost" size="icon" onClick={toggleTheme} className="rounded-full">
            {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </Button>
        </div>
        
        <Tabs defaultValue="chat" className="flex-1 flex flex-col">
          <TabsList className="mx-auto rounded-full">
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
  }

  return (
    <div className="flex flex-col h-screen">
      <div className="p-4 flex justify-between items-center">
        <Link to="/newsletter">
          <Button variant="ghost" size="icon" className="rounded-full">
            <Newspaper className="h-5 w-5" />
          </Button>
        </Link>
        <Button variant="ghost" size="icon" onClick={toggleTheme} className="rounded-full">
          {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </Button>
      </div>
      
      <div className="flex flex-1 overflow-hidden">
        <div className="w-[60%] border-r">
          <ChatContainer />
        </div>
        <div className="w-[40%] p-6 overflow-y-auto">
          <TaskCalendar />
        </div>
      </div>
    </div>
  );
};

export default Index;
