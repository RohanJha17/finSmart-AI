import React, { useRef, useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Upload, Search, Mic, Plus } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Textarea } from "@/components/ui/textarea";
import Footer from "../components/Footer";

const Transactions: React.FC = () => {
  const [transactions, setTransactions] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [manualDate, setManualDate] = useState("");
  const [manualAmount, setManualAmount] = useState("");
  const [manualDescription, setManualDescription] = useState("");
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any | null>(null);

  // ✅ Cleanup on unmount
  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch (_) {}
        recognitionRef.current = null;
      }
    };
  }, []);

  // ✅ Handle file selection
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setCsvFile(file);
      toast.info(`Selected file: ${file.name}`);
    }
  };

  // ✅ Upload CSV to API
  const handleCsvSubmit = async () => {
    if (!csvFile) {
      toast.error("Please select a CSV file first!");
      return;
    }

    setIsUploading(true);
    const formData = new FormData();
    formData.append("file", csvFile);

    try {
      const res = await fetch(
        "https://shrey7781-finsmart-ai-api.hf.space/upload-csv",
        {
          method: "POST",
          body: formData,
        }
      );

      const text = await res.text();
      let data;
      try {
        data = JSON.parse(text);
      } catch {
        data = text;
      }

      if (res.ok) {
        toast.success("CSV uploaded successfully!");
        console.log("API Response:", data);

        if (data && Array.isArray(data.transactions)) {
          setTransactions((prev) => [...data.transactions, ...prev]);
        }
      } else {
        toast.error(
          "Upload failed: " + (data?.message || "Unexpected response format")
        );
      }
    } catch (error: any) {
      console.error("CSV upload error:", error);
      toast.error("Error uploading CSV: " + error.message);
    } finally {
      setIsUploading(false);
    }
  };

  // ✅ Manual entry - Convert transaction to CSV and upload as FormData
  const handleManualEntry = async () => {
    if (!manualDate || !manualAmount || !manualDescription) {
      toast.error("Please fill all fields");
      return;
    }

    try {
      // Create a CSV text that matches your upload-csv format
      const csvContent = `date,amount,description\n${manualDate},${manualAmount},"${manualDescription}"`;

      // Create a file-like object
      const csvBlob = new Blob([csvContent], { type: "text/csv" });
      const formData = new FormData();
      formData.append("file", csvBlob, "manual_transaction.csv");

      const res = await fetch(
        "https://shrey7781-finsmart-ai-api.hf.space/upload-csv",
        {
          method: "POST",
          body: formData,
        }
      );

      const text = await res.text();
      let result;
      try {
        result = JSON.parse(text);
      } catch {
        result = text;
      }

      console.log("Manual Transaction Upload Response:", result);

      if (res.ok) {
        toast.success("Transaction added successfully!");

        // Optionally update the frontend immediately
        setTransactions((prev) => [
          {
            id: prev.length + 1,
            date: manualDate,
            description: manualDescription,
            amount: parseFloat(manualAmount),
            category:
              typeof result === "object" && result.predicted_category
                ? result.predicted_category
                : "Uncategorized",
            balance: prev[0]?.balance || 0,
          },
          ...prev,
        ]);

        // Clear form
        setManualDate("");
        setManualAmount("");
        setManualDescription("");
      } else {
        toast.error("Failed to add transaction. Response: " + text);
      }
    } catch (error: any) {
      console.error("Manual entry error:", error);
      toast.error("Failed to add transaction: " + error.message);
    }
  };



  // ✅ Voice input for description
  const handleVoiceInput = async () => {
    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    const SpeechRecognition =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      toast.error("Voice recognition not supported in this browser.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach((t) => t.stop());
    } catch {
      toast.error("Microphone permission denied.");
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = "en-IN";
      recognition.interimResults = false;
      recognition.continuous = false;

      recognition.onstart = () => {
        setIsListening(true);
        toast.info("Listening... please speak now.");
      };

      recognition.onresult = (event: any) => {
        let transcript = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        transcript = transcript.trim();
        if (transcript) {
          setManualDescription(transcript);
          toast.success("Description captured!");
        } else {
          toast.error("No speech detected. Try again.");
        }
      };

      recognition.onerror = (event: any) => {
        toast.error("Voice recognition error: " + event.error);
        setIsListening(false);
      };

      recognition.onend = () => setIsListening(false);
      recognitionRef.current = recognition;
      recognition.start();
    } catch (err) {
      console.error(err);
      toast.error("Voice input failed to start.");
    }
  };

  // ✅ Search filter
  const filteredTransactions = transactions.filter(
    (t) =>
      t.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.category?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getCategoryBadge = (category: string) => {
    const variants: Record<
      string,
      "default" | "secondary" | "destructive" | "outline"
    > = {
      Food: "default",
      Transport: "secondary",
      Entertainment: "outline",
      Shopping: "destructive",
      Salary: "default",
    };
    return variants[category] || "default";
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2">Transactions</h1>
        <p className="text-muted-foreground">
          Manage and view all your transactions
        </p>
      </div>

      {/* Upload & Manual Entry Section */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Upload CSV */}
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle>Upload Bank Statement</CardTitle>
            <CardDescription>
              Upload a CSV file to import transactions
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="csv-upload">Select CSV File</Label>
              <Input
                id="csv-upload"
                type="file"
                accept=".csv"
                onChange={handleFileUpload}
              />
            </div>
            <Button
              className="w-full"
              onClick={handleCsvSubmit}
              disabled={isUploading}
            >
              <Upload className="mr-2 h-4 w-4" />
              {isUploading ? "Uploading..." : "Upload CSV"}
            </Button>
          </CardContent>
        </Card>

        {/* Manual Entry */}
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle>Manual Entry</CardTitle>
            <CardDescription>
              Add a transaction manually or use voice input
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="manual-date">Date</Label>
              <Input
                id="manual-date"
                type="date"
                value={manualDate}
                onChange={(e) => setManualDate(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="manual-amount">Amount (₹)</Label>
              <Input
                id="manual-amount"
                type="number"
                placeholder="Enter amount (negative for expense)"
                value={manualAmount}
                onChange={(e) => setManualAmount(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="manual-description">Description</Label>
              <div className="flex gap-2 items-start">
                <Textarea
                  id="manual-description"
                  placeholder="Enter transaction description"
                  value={manualDescription}
                  onChange={(e) => setManualDescription(e.target.value)}
                  className="resize-none"
                  rows={2}
                />
                <Button
                  variant="outline"
                  size="icon"
                  onClick={handleVoiceInput}
                  className={`transition-all duration-200 ${
                    isListening
                      ? "bg-red-500 text-white scale-105 shadow-md"
                      : ""
                  }`}
                >
                  <Mic className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <Button
              onClick={handleManualEntry}
              className="w-full bg-blue-600 hover:bg-blue-700"
            >
              <Plus className="mr-2 h-4 w-4" />
              Add Transaction
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Transactions Table */}
      <Card className="shadow-card">
        <CardHeader>
          <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
            <div>
              <CardTitle>All Transactions</CardTitle>
              <CardDescription>
                View and filter your transaction history
              </CardDescription>
            </div>
            <div className="relative w-full md:w-64">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search transactions..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead className="text-right">Balance</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredTransactions.map((transaction) => (
                  <TableRow key={transaction.id}>
                    <TableCell>{transaction.date}</TableCell>
                    <TableCell>{transaction.description}</TableCell>
                    <TableCell>
                      <Badge variant={getCategoryBadge(transaction.category)}>
                        {transaction.category}
                      </Badge>
                    </TableCell>
                    <TableCell
                      className={`text-right font-semibold ${
                        transaction.amount > 0
                          ? "text-green-600"
                          : "text-red-600"
                      }`}
                    >
                      {transaction.amount > 0 ? "+" : ""}₹
                      {Math.abs(transaction.amount)}
                    </TableCell>
                    <TableCell className="text-right">
                      ₹{transaction.balance}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Footer />
    </div>
    
  );
};

export default Transactions;