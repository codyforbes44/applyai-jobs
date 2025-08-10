import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { User, Search, Filter, UserCheck, UserX, Edit, Shield, Eye, MoreHorizontal } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';

interface UserProfile {
  id: string;
  user_id: string;
  full_name: string | null;
  email: string | null;
  role: string | null;
  bio: string | null;
  skills: string[] | null;
  experience_level: string | null;
  preferred_location: string | null;
  created_at: string;
  updated_at: string;
}

const roleColors = {
  admin: 'destructive',
  hr: 'default',
  candidate: 'secondary',
} as const;

const roleLabels = {
  admin: 'Administrator',
  hr: 'HR Manager',
  candidate: 'Candidate',
} as const;

export default function UserManager() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setUsers(data || []);
    } catch (error) {
      console.error('Error loading users:', error);
      toast({
        title: "Error",
        description: "Failed to load users",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const updateUserRole = async (userId: string, newRole: string) => {
    // Additional security confirmation for admin role changes
    if (newRole === 'admin') {
      const confirmed = window.confirm(
        'Are you sure you want to grant administrator privileges? This will give the user full system access.'
      );
      if (!confirmed) return;
    }

    try {
      const { error } = await supabase
        .from('profiles')
        .update({ role: newRole })
        .eq('user_id', userId);

      if (error) throw error;

      // Log security event for role changes
      await supabase
        .from('security_events')
        .insert({
          user_id: userId,
          event_type: 'role_change',
          event_details: {
            old_role: selectedUser?.role,
            new_role: newRole,
            changed_by: (await supabase.auth.getUser()).data.user?.id
          }
        });

      toast({
        title: "Success",
        description: `User role updated to ${roleLabels[newRole as keyof typeof roleLabels] || newRole}`,
      });

      loadUsers(); // Refresh the list
      setIsEditDialogOpen(false);
    } catch (error) {
      console.error('Error updating user role:', error);
      toast({
        title: "Error",
        description: "Failed to update user role. Please try again.",
        variant: "destructive",
      });
    }
  };

  const filteredUsers = users.filter(user => {
    const matchesSearch = !searchTerm || 
      user.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesRole = roleFilter === 'all' || user.role === roleFilter;
    
    return matchesSearch && matchesRole;
  });

  const getUserInitials = (user: UserProfile) => {
    if (user.full_name) {
      return user.full_name.split(' ').map(n => n[0]).join('').toUpperCase();
    }
    return user.email?.[0]?.toUpperCase() || 'U';
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            User Management
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Search and Filter Controls */}
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by name or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={roleFilter} onValueChange={setRoleFilter}>
              <SelectTrigger className="w-full sm:w-[200px]">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Filter by role" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Roles</SelectItem>
                <SelectItem value="admin">Administrators</SelectItem>
                <SelectItem value="hr">HR Managers</SelectItem>
                <SelectItem value="candidate">Candidates</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* User Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="bg-accent/50 p-4 rounded-lg">
              <div className="text-2xl font-bold">{users.length}</div>
              <div className="text-sm text-muted-foreground">Total Users</div>
            </div>
            <div className="bg-accent/50 p-4 rounded-lg">
              <div className="text-2xl font-bold">{users.filter(u => u.role === 'admin').length}</div>
              <div className="text-sm text-muted-foreground">Administrators</div>
            </div>
            <div className="bg-accent/50 p-4 rounded-lg">
              <div className="text-2xl font-bold">{users.filter(u => u.role === 'hr').length}</div>
              <div className="text-sm text-muted-foreground">HR Managers</div>
            </div>
            <div className="bg-accent/50 p-4 rounded-lg">
              <div className="text-2xl font-bold">{users.filter(u => u.role === 'candidate').length}</div>
              <div className="text-sm text-muted-foreground">Candidates</div>
            </div>
          </div>

          {/* Users Table */}
          <div className="border rounded-lg">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Experience Level</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead>Joined</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredUsers.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell>
                      <div className="flex items-center space-x-3">
                        <Avatar>
                          <AvatarImage src={undefined} />
                          <AvatarFallback>{getUserInitials(user)}</AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="font-medium">{user.full_name || 'Unknown'}</div>
                          <div className="text-sm text-muted-foreground">{user.email}</div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={roleColors[user.role as keyof typeof roleColors] || 'outline'}>
                        {roleLabels[user.role as keyof typeof roleLabels] || user.role || 'No Role'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <span className="capitalize">{user.experience_level || 'Not specified'}</span>
                    </TableCell>
                    <TableCell>{user.preferred_location || 'Not specified'}</TableCell>
                    <TableCell>{formatDate(user.created_at)}</TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            onClick={() => {
                              setSelectedUser(user);
                              setIsViewDialogOpen(true);
                            }}
                          >
                            <Eye className="h-4 w-4 mr-2" />
                            View Details
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => {
                              setSelectedUser(user);
                              setIsEditDialogOpen(true);
                            }}
                          >
                            <Edit className="h-4 w-4 mr-2" />
                            Edit Role
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {filteredUsers.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              No users found matching your criteria.
            </div>
          )}
        </CardContent>
      </Card>

      {/* View User Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>User Details</DialogTitle>
          </DialogHeader>
          {selectedUser && (
            <div className="space-y-6">
              <div className="flex items-center space-x-4">
                <Avatar className="h-16 w-16">
                  <AvatarImage src={undefined} />
                  <AvatarFallback className="text-lg">{getUserInitials(selectedUser)}</AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="text-xl font-semibold">{selectedUser.full_name || 'Unknown'}</h3>
                  <p className="text-muted-foreground">{selectedUser.email}</p>
                  <Badge variant={roleColors[selectedUser.role as keyof typeof roleColors] || 'outline'}>
                    {roleLabels[selectedUser.role as keyof typeof roleLabels] || selectedUser.role || 'No Role'}
                  </Badge>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Experience Level</label>
                  <p className="capitalize">{selectedUser.experience_level || 'Not specified'}</p>
                </div>
                <div>
                  <label className="text-sm font-medium">Preferred Location</label>
                  <p>{selectedUser.preferred_location || 'Not specified'}</p>
                </div>
                <div>
                  <label className="text-sm font-medium">Joined</label>
                  <p>{formatDate(selectedUser.created_at)}</p>
                </div>
                <div>
                  <label className="text-sm font-medium">Last Updated</label>
                  <p>{formatDate(selectedUser.updated_at)}</p>
                </div>
              </div>

              {selectedUser.bio && (
                <div>
                  <label className="text-sm font-medium">Bio</label>
                  <p className="mt-1">{selectedUser.bio}</p>
                </div>
              )}

              {selectedUser.skills && selectedUser.skills.length > 0 && (
                <div>
                  <label className="text-sm font-medium">Skills</label>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {selectedUser.skills.map((skill, index) => (
                      <Badge key={index} variant="secondary">{skill}</Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Edit Role Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit User Role</DialogTitle>
          </DialogHeader>
          {selectedUser && (
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <Avatar>
                  <AvatarImage src={undefined} />
                  <AvatarFallback>{getUserInitials(selectedUser)}</AvatarFallback>
                </Avatar>
                <div>
                  <div className="font-medium">{selectedUser.full_name || 'Unknown'}</div>
                  <div className="text-sm text-muted-foreground">{selectedUser.email}</div>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium">Current Role</label>
                <Badge variant={roleColors[selectedUser.role as keyof typeof roleColors] || 'outline'} className="ml-2">
                  {roleLabels[selectedUser.role as keyof typeof roleLabels] || selectedUser.role || 'No Role'}
                </Badge>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">New Role</label>
                <div className="space-y-2">
                  <Button
                    variant="outline"
                    className="w-full justify-start"
                    onClick={() => updateUserRole(selectedUser.user_id, 'candidate')}
                  >
                    <UserCheck className="h-4 w-4 mr-2" />
                    Candidate
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full justify-start"
                    onClick={() => updateUserRole(selectedUser.user_id, 'hr')}
                  >
                    <User className="h-4 w-4 mr-2" />
                    HR Manager
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full justify-start"
                    onClick={() => updateUserRole(selectedUser.user_id, 'admin')}
                  >
                    <Shield className="h-4 w-4 mr-2" />
                    Administrator
                  </Button>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}