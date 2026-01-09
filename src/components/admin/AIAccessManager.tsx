import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { createComponentLogger } from "@/utils/logger";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Key, Copy, Trash2, Shield, Activity, Calendar, Eye, EyeOff } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";

const logger = createComponentLogger('AIAccessManager');

interface ApiKey {
  id: string;
  name: string;
  key_prefix: string;
  permissions: string[];
  expires_at: string | null;
  last_used_at: string | null;
  is_active: boolean;
  created_at: string;
}

interface Permission {
  permission_name: string;
  description: string;
  category: string;
}

export const AIAccessManager = () => {
  const [apiKeys, setApiKeys] = useState<ApiKey[]>([]);
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [newKeyName, setNewKeyName] = useState("");
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]);
  const [expirationDays, setExpirationDays] = useState<string>("never");
  const [generatedKey, setGeneratedKey] = useState<string | null>(null);
  const [showKey, setShowKey] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [keysResponse, permissionsResponse] = await Promise.all([
        supabase.from("api_keys").select("*").order("created_at", { ascending: false }),
        supabase.from("ai_assistant_permissions").select("*").order("category", { ascending: true })
      ]);

      if (keysResponse.error) throw keysResponse.error;
      if (permissionsResponse.error) throw permissionsResponse.error;

      // Cast permissions from Json to string[] for type safety
      const keys: ApiKey[] = (keysResponse.data || []).map(key => ({
        ...key,
        permissions: Array.isArray(key.permissions) 
          ? (key.permissions as string[]) 
          : []
      }));
      
      setApiKeys(keys);
      setPermissions(permissionsResponse.data || []);
    } catch (error) {
      logger.error("Error loading data", { error });
      toast({
        title: "Error",
        description: "Failed to load API keys and permissions",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const generateApiKey = async () => {
    if (!newKeyName.trim()) {
      toast({
        title: "Error",
        description: "Please enter a name for the API key",
        variant: "destructive",
      });
      return;
    }

    setCreating(true);
    try {
      // Generate the API key using the database function
      const { data: keyData, error: keyError } = await supabase.rpc("generate_api_key");
      if (keyError) throw keyError;

      const apiKey = keyData as string;
      const keyPrefix = apiKey.substring(0, 8);
      const keyHash = await hashApiKey(apiKey);

      // Calculate expiration date
      let expiresAt = null;
      if (expirationDays !== "never") {
        const days = parseInt(expirationDays);
        expiresAt = new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();
      }

      // Insert the API key record
      const { error: insertError } = await supabase.from("api_keys").insert({
        name: newKeyName,
        key_hash: keyHash,
        key_prefix: keyPrefix,
        permissions: selectedPermissions,
        expires_at: expiresAt,
        user_id: (await supabase.auth.getUser()).data.user?.id,
      });

      if (insertError) throw insertError;

      setGeneratedKey(apiKey);
      setShowKey(true);
      setNewKeyName("");
      setSelectedPermissions([]);
      setExpirationDays("never");
      await loadData();

      toast({
        title: "Success",
        description: "API key generated successfully",
      });
    } catch (error) {
      logger.error("Error generating API key", { error });
      toast({
        title: "Error",
        description: "Failed to generate API key",
        variant: "destructive",
      });
    } finally {
      setCreating(false);
    }
  };

  const hashApiKey = async (apiKey: string): Promise<string> => {
    const encoder = new TextEncoder();
    const data = encoder.encode(apiKey);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  };

  const toggleKeyStatus = async (keyId: string, isActive: boolean) => {
    try {
      const { error } = await supabase
        .from("api_keys")
        .update({ is_active: !isActive })
        .eq("id", keyId);

      if (error) throw error;

      await loadData();
      toast({
        title: "Success",
        description: `API key ${!isActive ? "activated" : "deactivated"}`,
      });
    } catch (error) {
      logger.error("Error updating key status", { error, keyId });
      toast({
        title: "Error",
        description: "Failed to update API key status",
        variant: "destructive",
      });
    }
  };

  const deleteApiKey = async (keyId: string) => {
    try {
      const { error } = await supabase.from("api_keys").delete().eq("id", keyId);

      if (error) throw error;

      await loadData();
      toast({
        title: "Success",
        description: "API key deleted successfully",
      });
    } catch (error) {
      logger.error("Error deleting API key", { error, keyId });
      toast({
        title: "Error",
        description: "Failed to delete API key",
        variant: "destructive",
      });
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied",
      description: "API key copied to clipboard",
    });
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "Never";
    return new Date(dateString).toLocaleDateString();
  };

  const groupPermissionsByCategory = () => {
    return permissions.reduce((acc, permission) => {
      if (!acc[permission.category]) {
        acc[permission.category] = [];
      }
      acc[permission.category].push(permission);
      return acc;
    }, {} as Record<string, Permission[]>);
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="space-y-2">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-4 w-96" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
        </div>
        <Skeleton className="h-64" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold">AI Assistant Access Management</h2>
        <p className="text-muted-foreground">
          Grant and manage AI assistant access to your recruitment platform
        </p>
      </div>

      <Tabs defaultValue="keys" className="w-full">
        <TabsList>
          <TabsTrigger value="keys">
            <Key className="h-4 w-4 mr-2" />
            API Keys
          </TabsTrigger>
          <TabsTrigger value="permissions">
            <Shield className="h-4 w-4 mr-2" />
            Permissions
          </TabsTrigger>
          <TabsTrigger value="logs">
            <Activity className="h-4 w-4 mr-2" />
            Access Logs
          </TabsTrigger>
        </TabsList>

        <TabsContent value="keys" className="space-y-6">
          {/* Generate New API Key */}
          <Card>
            <CardHeader>
              <CardTitle>Generate New AI Assistant API Key</CardTitle>
              <CardDescription>
                Create a new API key to grant me access to your system
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="keyName">Key Name</Label>
                  <Input
                    id="keyName"
                    value={newKeyName}
                    onChange={(e) => setNewKeyName(e.target.value)}
                    placeholder="e.g., Lovable AI Assistant Access"
                  />
                </div>
                <div>
                  <Label htmlFor="expiration">Expiration</Label>
                  <Select value={expirationDays} onValueChange={setExpirationDays}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="never">Never expires</SelectItem>
                      <SelectItem value="7">7 days</SelectItem>
                      <SelectItem value="30">30 days</SelectItem>
                      <SelectItem value="90">90 days</SelectItem>
                      <SelectItem value="365">1 year</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label>Permissions</Label>
                <div className="mt-2 space-y-4">
                  {Object.entries(groupPermissionsByCategory()).map(([category, categoryPermissions]) => (
                    <div key={category} className="space-y-2">
                      <h4 className="font-medium capitalize">{category}</h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {categoryPermissions.map((permission) => (
                          <div key={permission.permission_name} className="flex items-center space-x-2">
                            <Checkbox
                              id={permission.permission_name}
                              checked={selectedPermissions.includes(permission.permission_name)}
                              onCheckedChange={(checked) => {
                                if (checked) {
                                  setSelectedPermissions([...selectedPermissions, permission.permission_name]);
                                } else {
                                  setSelectedPermissions(selectedPermissions.filter(p => p !== permission.permission_name));
                                }
                              }}
                            />
                            <Label htmlFor={permission.permission_name} className="text-sm">
                              {permission.description}
                            </Label>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <Button onClick={generateApiKey} disabled={creating} className="min-h-[44px]">
                {creating ? "Generating..." : "Generate API Key"}
              </Button>
            </CardContent>
          </Card>

          {/* Generated Key Display */}
          {generatedKey && (
            <Card className="border-green-200 bg-green-50">
              <CardHeader>
                <CardTitle className="text-green-800">API Key Generated!</CardTitle>
                <CardDescription className="text-green-600">
                  Copy this key now - it won't be shown again for security reasons
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center space-x-2">
                  <Input
                    value={showKey ? generatedKey : "•".repeat(40)}
                    readOnly
                    className="font-mono"
                  />
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setShowKey(!showKey)}
                  >
                    {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => copyToClipboard(generatedKey)}
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Existing API Keys */}
          <Card>
            <CardHeader>
              <CardTitle>Existing API Keys</CardTitle>
              <CardDescription>
                Manage your existing AI assistant API keys
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {apiKeys.length === 0 ? (
                  <p className="text-muted-foreground">No API keys generated yet</p>
                ) : (
                  apiKeys.map((key) => (
                    <div key={key.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="space-y-1">
                        <div className="flex items-center space-x-2">
                          <h4 className="font-medium">{key.name}</h4>
                          <Badge variant={key.is_active ? "default" : "secondary"}>
                            {key.is_active ? "Active" : "Inactive"}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Prefix: {key.key_prefix}••••••••
                        </p>
                        <div className="flex items-center space-x-4 text-xs text-muted-foreground">
                          <span>Created: {formatDate(key.created_at)}</span>
                          <span>Expires: {formatDate(key.expires_at)}</span>
                          <span>Last used: {formatDate(key.last_used_at)}</span>
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {(Array.isArray(key.permissions) ? key.permissions : []).map((permission) => (
                            <Badge key={permission} variant="outline" className="text-xs">
                              {permission}
                            </Badge>
                          ))}
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Switch
                          checked={key.is_active}
                          onCheckedChange={() => toggleKeyStatus(key.id, key.is_active)}
                        />
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => deleteApiKey(key.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="permissions">
          <Card>
            <CardHeader>
              <CardTitle>Available Permissions</CardTitle>
              <CardDescription>
                Overview of permissions that can be granted to AI assistants
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {Object.entries(groupPermissionsByCategory()).map(([category, categoryPermissions]) => (
                  <div key={category} className="space-y-3">
                    <h3 className="text-lg font-semibold capitalize">{category}</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {categoryPermissions.map((permission) => (
                        <div key={permission.permission_name} className="p-3 border rounded-lg">
                          <h4 className="font-medium">{permission.permission_name}</h4>
                          <p className="text-sm text-muted-foreground">{permission.description}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="logs">
          <Card>
            <CardHeader>
              <CardTitle>Access Logs</CardTitle>
              <CardDescription>
                Monitor AI assistant API usage and access patterns
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                API access logs will appear here once the AI assistant starts using the generated keys.
              </p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};
