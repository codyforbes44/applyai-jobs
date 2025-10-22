import { useState, useEffect } from 'react';
import { usePageAccess, type PageAccessRule, type PageAccessLog } from '@/hooks/usePageAccess';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { toast } from 'sonner';
import { Shield, Plus, Edit, Trash2, RefreshCw, Download, Eye } from 'lucide-react';
import { type AppRole } from '@/types/common';
import { availableRoles, pageAccessConfigs } from '@/config/pageAccessConfig';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export default function PageAccessManager() {
  const {
    accessRules,
    loading,
    createAccessRule,
    updateAccessRule,
    deleteAccessRule,
    getAccessLogs,
    refetch,
  } = usePageAccess();

  const [editingRule, setEditingRule] = useState<PageAccessRule | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [accessLogs, setAccessLogs] = useState<PageAccessLog[]>([]);
  const [logsLoading, setLogsLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // Form state
  const [formData, setFormData] = useState({
    page_path: '',
    admin_section_id: '',
    required_roles: [] as AppRole[],
    is_public: false,
    is_active: true,
    priority: 0,
  });

  const loadAccessLogs = async () => {
    try {
      setLogsLoading(true);
      const logs = await getAccessLogs(100);
      setAccessLogs(logs);
    } catch (error) {
      console.error('Error loading access logs:', error);
      toast.error('Failed to load access logs');
    } finally {
      setLogsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      if (editingRule) {
        await updateAccessRule(editingRule.id, formData);
        toast.success('Access rule updated successfully');
      } else {
        await createAccessRule(formData);
        toast.success('Access rule created successfully');
      }
      setIsDialogOpen(false);
      resetForm();
    } catch (error: any) {
      console.error('Error saving access rule:', error);
      toast.error(error.message || 'Failed to save access rule');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this access rule?')) return;

    try {
      await deleteAccessRule(id);
      toast.success('Access rule deleted successfully');
    } catch (error: any) {
      console.error('Error deleting access rule:', error);
      toast.error(error.message || 'Failed to delete access rule');
    }
  };

  const handleEdit = (rule: PageAccessRule) => {
    setEditingRule(rule);
    setFormData({
      page_path: rule.page_path,
      admin_section_id: rule.admin_section_id || '',
      required_roles: rule.required_roles,
      is_public: rule.is_public,
      is_active: rule.is_active,
      priority: rule.priority,
    });
    setIsDialogOpen(true);
  };

  const resetForm = () => {
    setEditingRule(null);
    setFormData({
      page_path: '',
      admin_section_id: '',
      required_roles: [],
      is_public: false,
      is_active: true,
      priority: 0,
    });
  };

  const toggleRole = (role: AppRole) => {
    setFormData((prev) => ({
      ...prev,
      required_roles: prev.required_roles.includes(role)
        ? prev.required_roles.filter((r) => r !== role)
        : [...prev.required_roles, role],
    }));
  };

  const exportLogs = () => {
    const csv = [
      ['Timestamp', 'User ID', 'Page Path', 'Section', 'Access Granted', 'User Roles'],
      ...accessLogs.map((log) => [
        new Date(log.created_at).toLocaleString(),
        log.user_id || 'N/A',
        log.page_path,
        log.admin_section_id || 'N/A',
        log.access_granted ? 'Yes' : 'No',
        log.user_roles.join(', '),
      ]),
    ]
      .map((row) => row.join(','))
      .join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `page-access-logs-${new Date().toISOString()}.csv`;
    a.click();
    toast.success('Logs exported successfully');
  };

  const filteredRules = accessRules.filter(
    (rule) =>
      rule.page_path.toLowerCase().includes(searchTerm.toLowerCase()) ||
      rule.admin_section_id?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredLogs = accessLogs.filter(
    (log) =>
      log.page_path.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.user_id?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Page Access Control</h2>
          <p className="text-muted-foreground">
            Manage role-based access control for pages and admin sections
          </p>
        </div>
        <Button onClick={refetch} variant="outline" size="icon">
          <RefreshCw className="h-4 w-4" />
        </Button>
      </div>

      <Tabs defaultValue="rules" className="space-y-4">
        <TabsList>
          <TabsTrigger value="rules">Access Rules</TabsTrigger>
          <TabsTrigger value="logs">Access Logs</TabsTrigger>
        </TabsList>

        <TabsContent value="rules" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Page Access Rules</CardTitle>
                  <CardDescription>
                    Configure which roles can access specific pages and admin sections
                  </CardDescription>
                </div>
                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                  <DialogTrigger asChild>
                    <Button onClick={resetForm}>
                      <Plus className="mr-2 h-4 w-4" />
                      Add Rule
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl">
                    <DialogHeader>
                      <DialogTitle>
                        {editingRule ? 'Edit Access Rule' : 'Create Access Rule'}
                      </DialogTitle>
                      <DialogDescription>
                        Define which roles can access this page or admin section
                      </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleSubmit} className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="page_path">Page Path *</Label>
                        <Select
                          value={formData.page_path}
                          onValueChange={(value) =>
                            setFormData((prev) => ({ ...prev, page_path: value }))
                          }
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select a page..." />
                          </SelectTrigger>
                          <SelectContent>
                            {pageAccessConfigs.map((config) => (
                              <SelectItem key={config.path} value={config.path}>
                                {config.path} - {config.description}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label>Required Roles *</Label>
                        <div className="flex flex-wrap gap-2">
                          {availableRoles.map((role) => (
                            <Badge
                              key={role.value}
                              variant={
                                formData.required_roles.includes(role.value)
                                  ? 'default'
                                  : 'outline'
                              }
                              className="cursor-pointer"
                              onClick={() => toggleRole(role.value)}
                            >
                              {role.label}
                            </Badge>
                          ))}
                        </div>
                      </div>

                      <div className="flex items-center space-x-2">
                        <Switch
                          id="is_public"
                          checked={formData.is_public}
                          onCheckedChange={(checked) =>
                            setFormData((prev) => ({ ...prev, is_public: checked }))
                          }
                        />
                        <Label htmlFor="is_public">Public Access (No Authentication Required)</Label>
                      </div>

                      <div className="flex items-center space-x-2">
                        <Switch
                          id="is_active"
                          checked={formData.is_active}
                          onCheckedChange={(checked) =>
                            setFormData((prev) => ({ ...prev, is_active: checked }))
                          }
                        />
                        <Label htmlFor="is_active">Active</Label>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="priority">Priority (Higher = Takes Precedence)</Label>
                        <Input
                          id="priority"
                          type="number"
                          value={formData.priority}
                          onChange={(e) =>
                            setFormData((prev) => ({
                              ...prev,
                              priority: parseInt(e.target.value) || 0,
                            }))
                          }
                        />
                      </div>

                      <div className="flex justify-end gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => setIsDialogOpen(false)}
                        >
                          Cancel
                        </Button>
                        <Button type="submit">
                          {editingRule ? 'Update Rule' : 'Create Rule'}
                        </Button>
                      </div>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent>
              <div className="mb-4">
                <Input
                  placeholder="Search by page path or section..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>

              {loading ? (
                <div className="text-center py-8 text-muted-foreground">Loading rules...</div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Page Path</TableHead>
                      <TableHead>Section ID</TableHead>
                      <TableHead>Required Roles</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Priority</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredRules.map((rule) => (
                      <TableRow key={rule.id}>
                        <TableCell className="font-mono text-sm">{rule.page_path}</TableCell>
                        <TableCell>{rule.admin_section_id || 'N/A'}</TableCell>
                        <TableCell>
                          <div className="flex flex-wrap gap-1">
                            {rule.is_public ? (
                              <Badge variant="secondary">Public</Badge>
                            ) : (
                              rule.required_roles.map((role) => (
                                <Badge key={role} variant="outline">
                                  {role}
                                </Badge>
                              ))
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant={rule.is_active ? 'default' : 'secondary'}>
                            {rule.is_active ? 'Active' : 'Inactive'}
                          </Badge>
                        </TableCell>
                        <TableCell>{rule.priority}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleEdit(rule)}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleDelete(rule.id)}
                            >
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="logs" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Access Logs</CardTitle>
                  <CardDescription>
                    View recent page access attempts and audit trail
                  </CardDescription>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" onClick={loadAccessLogs}>
                    <RefreshCw className="mr-2 h-4 w-4" />
                    Refresh
                  </Button>
                  <Button variant="outline" onClick={exportLogs}>
                    <Download className="mr-2 h-4 w-4" />
                    Export CSV
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="mb-4">
                <Input
                  placeholder="Search by page or user ID..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>

              {logsLoading ? (
                <div className="text-center py-8 text-muted-foreground">Loading logs...</div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Timestamp</TableHead>
                      <TableHead>User ID</TableHead>
                      <TableHead>Page Path</TableHead>
                      <TableHead>Access</TableHead>
                      <TableHead>User Roles</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredLogs.map((log) => (
                      <TableRow key={log.id}>
                        <TableCell>{new Date(log.created_at).toLocaleString()}</TableCell>
                        <TableCell className="font-mono text-sm">
                          {log.user_id?.substring(0, 8)}...
                        </TableCell>
                        <TableCell className="font-mono text-sm">{log.page_path}</TableCell>
                        <TableCell>
                          <Badge variant={log.access_granted ? 'default' : 'destructive'}>
                            {log.access_granted ? 'Granted' : 'Denied'}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-wrap gap-1">
                            {log.user_roles.map((role) => (
                              <Badge key={role} variant="outline">
                                {role}
                              </Badge>
                            ))}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
