import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";
import type { InsertStore } from "@shared/schema";

interface AddStoreFormProps {
  onSubmit: (data: InsertStore) => void;
  isLoading: boolean;
  error?: Error | null;
}

export default function AddStoreForm({ onSubmit, isLoading, error }: AddStoreFormProps) {
  const [storeData, setStoreData] = useState<InsertStore>({
    name: "",
    email: "",
    password: "",
    address: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(storeData);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setStoreData({
      ...storeData,
      [e.target.name]: e.target.value,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            {error.message || "Failed to create store. Please try again."}
          </AlertDescription>
        </Alert>
      )}

      <div>
        <Label htmlFor="name">Store Name</Label>
        <Input
          id="name"
          name="name"
          type="text"
          required
          minLength={20}
          maxLength={60}
          value={storeData.name}
          onChange={handleChange}
          className="mt-1"
        />
        <p className="mt-1 text-xs text-gray-500">20-60 characters required</p>
      </div>

      <div>
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          name="email"
          type="email"
          required
          value={storeData.email}
          onChange={handleChange}
          className="mt-1"
        />
      </div>

      <div>
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          name="password"
          type="password"
          required
          minLength={8}
          maxLength={16}
          pattern="^(?=.*[A-Z])(?=.*[!@#$%^&*]).*$"
          value={storeData.password}
          onChange={handleChange}
          className="mt-1"
        />
        <p className="mt-1 text-xs text-gray-500">
          8-16 chars, 1 uppercase, 1 special character
        </p>
      </div>

      <div>
        <Label htmlFor="address">Address</Label>
        <Textarea
          id="address"
          name="address"
          required
          maxLength={400}
          rows={3}
          value={storeData.address}
          onChange={handleChange}
          className="mt-1"
        />
        <p className="mt-1 text-xs text-gray-500">Maximum 400 characters</p>
      </div>

      <div className="flex justify-end space-x-3 pt-4">
        <Button 
          type="submit" 
          disabled={isLoading}
        >
          {isLoading ? "Creating..." : "Create Store"}
        </Button>
      </div>
    </form>
  );
}
