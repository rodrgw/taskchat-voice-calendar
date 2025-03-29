
import React from "react";
import { useTask } from "@/contexts/TaskContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AlarmClock, X } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

const AlarmsList: React.FC = () => {
  const { alarms, removeAlarm } = useTask();

  if (alarms.length === 0) {
    return null;
  }

  return (
    <Card className="mb-4">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg flex items-center">
          <AlarmClock className="mr-2 h-5 w-5" />
          Alarmes Ativos
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ul className="space-y-2">
          {alarms.map((alarm) => (
            <li key={alarm.id} className="flex justify-between items-center p-2 rounded-md bg-accent/20">
              <div>
                <p className="font-medium">{alarm.label}</p>
                <p className="text-sm text-muted-foreground">
                  {format(new Date(alarm.time), "HH:mm", { locale: ptBR })}
                </p>
              </div>
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={() => removeAlarm(alarm.id)}
                className="h-8 w-8"
              >
                <X className="h-4 w-4" />
              </Button>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
};

export default AlarmsList;
