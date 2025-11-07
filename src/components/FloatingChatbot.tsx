import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Send, Bot, User, MessageSquare, X } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";

interface Message {
  id: number;
  text: string;
  sender: "user" | "bot";
  timestamp: Date;
}

interface Transaction {
  id: number;
  category: string;
  amount: number;
  date: string;
  description: string;
}

const FloatingChatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      text: "Hello! I'm your FinSmart AI assistant. How can I help you manage your finances today?",
      sender: "bot",
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  // 👇 Ref for auto-scroll
  const scrollRef = useRef<HTMLDivElement>(null);

  // 👇 Smooth scroll to bottom whenever messages change
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage: Message = {
      id: Date.now(),
      text: input,
      sender: "user",
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    const botResponse = await generateResponse(input);

    const botMessage: Message = {
      id: Date.now() + 1,
      text: botResponse,
      sender: "bot",
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, botMessage]);
    setLoading(false);
  };

  // 🧠 Generate AI or database-driven response
  const generateResponse = async (query: string): Promise<string> => {
    const lowerQuery = query.toLowerCase();

    try {
      // 🎯 Detect date patterns like 11/2/2025, 2-11-2025, etc.
      const dateMatch = query.match(/(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})/);
      let targetDate: string | null = null;

      if (dateMatch) {
        const [_, d1, d2, y] = dateMatch;
        const fullYear = y.length === 2 ? "20" + y : y;

        // Normalize assuming user might type DD/MM/YYYY or MM/DD/YYYY
        const day = parseInt(d1) > 12 ? d1 : d2;
        const month = parseInt(d1) > 12 ? d2 : d1;
        targetDate = `${fullYear}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
      }

      // 🎯 Detect category keyword
      let category = "";
      if (lowerQuery.includes("food")) category = "Food";
      else if (lowerQuery.includes("shopping")) category = "Shopping";
      else if (lowerQuery.includes("transport")) category = "Transport";
      else if (lowerQuery.includes("entertainment")) category = "Entertainment";
      else if (lowerQuery.includes("insurance")) category = "Insurance";
      else if (lowerQuery.includes("health")) category = "Health";

      // Fetch data from live API
      const endpoint = "https://shrey7781-finsmart-ai-api.hf.space/transactions";
      const res = await fetch(endpoint);
      if (!res.ok) {
        console.error("API error:", res.status);
        return "Sorry, I couldn’t access your transaction data right now.";
      }

      const data: any[] = await res.json();
      if (!Array.isArray(data) || data.length === 0) {
        return "I couldn’t find any transactions related to your query.";
      }

      // Helper: format API date -> 'YYYY-MM-DD'
      const normalizeDate = (dateStr: string): string => dateStr.split(" ")[0];

      // ✅ Handle: Date + Category (most specific)
      if (targetDate && category) {
        const filtered = data.filter(
          (tx) =>
            normalizeDate(tx.date) === targetDate &&
            tx.predicted_category.toLowerCase() === category.toLowerCase()
        );

        if (filtered.length === 0)
          return `You have no ${category} transactions on ${new Date(targetDate).toLocaleDateString()}.`;

        const total = filtered.reduce((sum, tx) => sum + tx.amount, 0);
        return `On ${new Date(targetDate).toLocaleDateString()}, you spent ₹${total} on ${category} (${filtered.length} transaction${filtered.length > 1 ? "s" : ""}).`;
      }

      // ✅ Handle: Only Date
      if (targetDate) {
        const filtered = data.filter((tx) => normalizeDate(tx.date) === targetDate);
        if (filtered.length === 0)
          return `You have no transactions on ${new Date(targetDate).toLocaleDateString()}.`;

        const total = filtered.reduce((sum, tx) => sum + tx.amount, 0);
        const breakdown = filtered.reduce((acc: Record<string, number>, tx) => {
          acc[tx.predicted_category] = (acc[tx.predicted_category] || 0) + tx.amount;
          return acc;
        }, {});
        const breakdownText = Object.entries(breakdown)
          .map(([cat, amt]) => `${cat}: ₹${amt}`)
          .join(", ");
        return `On ${new Date(targetDate).toLocaleDateString()}, you spent a total of ₹${total}. Breakdown — ${breakdownText}.`;
      }

      // ✅ Handle: Only Category
      if (category) {
        const filtered = data.filter(
          (tx) => tx.predicted_category.toLowerCase() === category.toLowerCase()
        );
        if (filtered.length === 0)
          return `You have no ${category} transactions.`;

        const total = filtered.reduce((sum, tx) => sum + tx.amount, 0);
        const latest = filtered[filtered.length - 1];
        return `You have ${filtered.length} ${category} transactions. Total spent: ₹${total}. The latest was ₹${latest.amount} on ${new Date(
          latest.date
        ).toLocaleDateString()}.`;
      }

      // ✅ Default summary
      const total = data.reduce((sum, tx) => sum + tx.amount, 0);
      return `You have ${data.length} total transactions amounting to ₹${total}.`;

    } catch (err) {
      console.error("Error:", err);
      return "Something went wrong while fetching transaction data.";
    }
  };

  return (
    <>
      {/* Floating Chat Window */}
      <div
        className={cn(
          "fixed bottom-24 right-6 w-96 h-[500px] z-50 transition-all duration-300 ease-in-out",
          isOpen ? "scale-100 opacity-100" : "scale-0 opacity-0"
        )}
      >
        <Card className="shadow-2xl h-full flex flex-col">
          <CardHeader className="border-b flex flex-row items-center justify-between p-4">
            <div className="flex items-center">
              <Bot className="mr-2 h-5 w-5 text-primary" />
              <div>
                <CardTitle className="text-base">FinSmart AI Assistant</CardTitle>
                <CardDescription className="text-xs">
                  Ask me anything about your finances
                </CardDescription>
              </div>
            </div>
            <Button variant="ghost" size="icon" onClick={() => setIsOpen(false)} className="h-8 w-8">
              <X className="h-4 w-4" />
            </Button>
          </CardHeader>

          <CardContent className="flex-1 flex flex-col p-0 overflow-hidden">
            <ScrollArea className="flex-1 p-4 scroll-smooth pointer-events-auto">
              <div className="space-y-4">
                {messages.map((message) => (
                  <MessageBubble key={message.id} message={message} />
                ))}

                {loading && (
                  <div className="text-center text-xs text-gray-400">
                    Analyzing your transactions...
                  </div>
                )}

                {/* 👇 Invisible anchor for smooth auto-scroll */}
                <div ref={scrollRef} />
              </div>
            </ScrollArea>

            <div className="border-t p-4">
              <div className="flex space-x-2">
                <Input
                  placeholder="Ask me anything..."
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && handleSend()}
                />
                <Button onClick={handleSend} size="icon">
                  <Send className="h-4 w-4" />
                </Button>
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                <SuggestionChip
                  text="How much did I spend on Food?"
                  onClick={() => setInput("How much did I spend on Food this month?")}
                />
                <SuggestionChip
                  text="Show recent transactions"
                  onClick={() => setInput("Show my recent transactions")}
                />
                <SuggestionChip
                  text="Ways to save ₹500"
                  onClick={() => setInput("Suggest me ways to save ₹500 this week")}
                />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Floating button */}
      <Button
        onClick={() => setIsOpen(!isOpen)}
        size="icon"
        className={cn(
          "fixed bottom-6 right-6 h-14 w-14 rounded-full shadow-2xl z-50 transition-all duration-300 hover:scale-110",
          isOpen && "rotate-0"
        )}
      >
        <MessageSquare className="h-6 w-6 animate-pulse" />
      </Button>
    </>
  );
};

// 💬 Message Bubble UI
const MessageBubble = ({ message }: { message: Message }) => {
  const isBot = message.sender === "bot";
  return (
    <div className={`flex ${isBot ? "justify-start" : "justify-end"}`}>
      <div
        className={`flex items-start space-x-2 max-w-[80%] ${
          !isBot && "flex-row-reverse space-x-reverse"
        }`}
      >
        <div
          className={`flex-shrink-0 h-8 w-8 rounded-full flex items-center justify-center ${
            isBot ? "bg-primary" : "bg-success"
          }`}
        >
          {isBot ? (
            <Bot className="h-5 w-5 text-primary-foreground" />
          ) : (
            <User className="h-5 w-5 text-success-foreground" />
          )}
        </div>
        <div
          className={`rounded-2xl px-4 py-2 ${
            isBot ? "bg-accent" : "bg-primary text-primary-foreground"
          }`}
        >
          <p className="text-sm">{message.text}</p>
        </div>
      </div>
    </div>
  );
};

// 💡 Suggestion Chips
const SuggestionChip = ({ text, onClick }: { text: string; onClick: () => void }) => {
  return (
    <Button variant="outline" size="sm" onClick={onClick} className="text-xs">
      {text}
    </Button>
  );
};

export default FloatingChatbot;
