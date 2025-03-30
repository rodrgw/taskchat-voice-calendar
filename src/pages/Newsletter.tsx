
import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Newspaper, Mail } from "lucide-react";
import { Link } from "react-router-dom";

const Newsletter: React.FC = () => {
  const [email, setEmail] = React.useState("");

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    // TODO: Implement newsletter subscription logic
    console.log("Subscribed with email:", email);
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <Link to="/" className="mb-4 inline-block">
        <Button variant="ghost" size="sm">
          Voltar
        </Button>
      </Link>
      
      <Card className="max-w-md mx-auto">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Newspaper className="h-6 w-6" />
            Newsletter
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground mb-4">
            Fique atualizado com as últimas novidades e informações importantes.
          </p>
          
          <form onSubmit={handleSubscribe} className="space-y-4">
            <div className="flex items-center gap-2">
              <Mail className="h-5 w-5 text-muted-foreground" />
              <Input 
                type="email" 
                placeholder="Seu melhor e-mail" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            
            <Button type="submit" className="w-full">
              Assinar Newsletter
            </Button>
          </form>
          
          <div className="mt-4 text-xs text-muted-foreground text-center">
            Ao se inscrever, você concorda com nossa política de privacidade.
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Newsletter;
