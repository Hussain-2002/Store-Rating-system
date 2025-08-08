import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";
import type { InsertUser } from "@shared/schema";

interface AddUserFormProps {
  onSubmit: (data: InsertUser) => void;
  isLoading: boolean;
  error?: Error | null;
}

export default function AddUserForm({ onSubmit, isLoading, error }: AddUserFormProps) {
  const [userData, setUserData] = useState<InsertUser>({
    name: "",
    email: "",
    password: "",
    address: "",
    role: "user",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(userData);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setUserData({
      ...userData,
      [e.target.name]: e.target.value,
    });
  };

  const handleRoleChange = (role: string) => {
    setUserData({
      ...userData,
      role: role as "admin" | "user" | "store_owner",
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            {error.message || "Failed to create user. Please try again."}
          </AlertDescription>
        </Alert>
      )}

      <div>
        <Label htmlFor="name">Full Name</Label>
        <Input
          id="name"
          name="name"
          type="text"
          required
          minLength={20}
          maxLength={60}
          value={userData.name}
          onChange={handleChange}
          className="mt-1"
        />
        <p className="mt-1 text-xs text-gray-500">20-60 characters required</p>
      </div>

      <div>
        <Label htmlFor="email">Email Address</Label>
        <Input
          id="email"
          name="email"
          type="email"
          required
          value={userData.email}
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
          value={userData.password}
          onChange={handleChange}
          className="mt-1"
        />
        <p className="mt-1 text-xs text-gray-500">
          8-16 chars, 1 uppercase, 1 special character
        </p>
      </div>

      <div>
        <Label htmlFor="role">Role</Label>
        <Select value={userData.role} onValueChange={handleRoleChange}>
          <SelectTrigger className="mt-1">
            <SelectValue placeholder="Select a role" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="user">User</SelectItem>
            <SelectItem value="store_owner">Store Owner</SelectItem>
            <SelectItem value="admin">Administrator</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label htmlFor="address">Address</Label>
        <Textarea
          id="address"
          name="address"
          required
          maxLength={400}
          rows={3}
          value={userData.address}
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
          {isLoading ? "Creating..." : "Create User"}
        </Button>
      </div>
    </form>
  );
}
