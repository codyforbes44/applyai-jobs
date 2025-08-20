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
import { User, Search, Filter, UserCheck, UserX, Edit, Shield, Eye, MoreHorizontal, Building2 } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useUserRoles, type AppRole } from '@/hooks/useUserRoles';

const sb = supabase as any;

interface UserProfile {
  id: string;
  user_id: string;
  full_name: string | null;
  email: string | null;
  bio: string | null;
  skills: string[] | null;
  experience_level: string | null;
  preferred_location: string | null;
  created_at: string;
  updated_at: string;
  roles: AppRole[];
}

const roleColors = {
  admin: 'destructive',
  hr: 'default',
  jobseeker: 'secondary',
  employer: 'default',
} as const;

const roleLabels = {
  admin: 'Administrator',
  hr: 'HR Manager',
  jobseeker: 'Job Seeker',
  employer: 'Employer',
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
  const { getAllUsersWithRoles, addUserRole, removeUserRole } = useUserRoles();

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const usersWithRoles = await getAllUsersWithRoles();
      setUsers(usersWithRoles);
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

  const handleAddRole = async (userId: string, role: AppRole) => {
    // Additional security confirmation for admin role changes
    if (role === 'admin') {
      const confirmed = window.confirm(
        'Are you sure you want to grant administrator privileges? This will give the user full system access.'
      );
      if (!confirmed) return;
    }

    try {
      // Skip unauthorized role since it's not in DB types yet
      if (role === 'unauthorized') {
        throw new Error('Unauthorized role cannot be manually assigned');
      }
      
      // Use the new secure role assignment function
      const { data, error } = await sb.rpc('assign_user_role', {
        target_user_id: userId,
        new_role: role as any
      });
      
      if (error) throw error;
      
      await loadUsers(); // Refresh the list
      toast({
        title: "Success",
        description: `${roleLabels[role]} role added successfully`,
      });
    } catch (error: any) {
      console.error('Error adding role:', error);
      toast({
        title: "Error",
        description: error.message || 'Failed to add role',
        variant: "destructive",
      });
    }
  };

  const handleRemoveRole = async (userId: string, role: AppRole) => {
    try {
      // Skip unauthorized role since it's not in DB types yet
      if (role === 'unauthorized') {
        throw new Error('Unauthorized role cannot be manually removed');
      }
      
      // Use the new secure role removal function
      const { data, error } = await sb.rpc('remove_user_role', {
        target_user_id: userId,
        role_to_remove: role as any
      });
      
      if (error) throw error;
      
      await loadUsers(); // Refresh the list
      toast({
        title: "Success",
        description: `${roleLabels[role]} role removed successfully`,
      });
    } catch (error: any) {
      console.error('Error removing role:', error);
      toast({
        title: "Error",
        description: error.message || 'Failed to remove role',
        variant: "destructive",
      });
    }
  };

  const filteredUsers = users.filter(user => {
    const matchesSearch = !searchTerm || 
      user.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesRole = roleFilter === 'all' || user.roles.includes(roleFilter as AppRole);
    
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
                <SelectItem value="jobseeker">Job Seekers</SelectItem>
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
              <div className="text-2xl font-bold">{users.filter(u => u.roles.includes('admin')).length}</div>
              <div className="text-sm text-muted-foreground">Administrators</div>
            </div>
            <div className="bg-accent/50 p-4 rounded-lg">
              <div className="text-2xl font-bold">{users.filter(u => u.roles.includes('hr')).length}</div>
              <div className="text-sm text-muted-foreground">HR Managers</div>
            </div>
            <div className="bg-accent/50 p-4 rounded-lg">
              <div className="text-2xl font-bold">{users.filter(u => u.roles.includes('jobseeker')).length}</div>
              <div className="text-sm text-muted-foreground">Job Seekers</div>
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
                      <div className="flex flex-wrap gap-1">
                        {user.roles.length > 0 ? user.roles.map(role => (
                          <Badge key={role} variant={roleColors[role as keyof typeof roleColors] || 'outline'}>
                            {roleLabels[role as keyof typeof roleLabels] || role}
                          </Badge>
                        )) : (
                          <Badge variant="outline">No Role</Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="capitalize">{user.experience_level || 'Not specified'}</span>
                    </TableCell>
                    <TableCell>{user.preferred_location || 'Not specified'}</TableCell>
                    <TableCell>{formatDate(user.created_at)}</TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm" aria-label="View user actions">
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
                  <div className="flex flex-wrap gap-1 mt-2">
                    {selectedUser.roles.length > 0 ? selectedUser.roles.map(role => (
                      <Badge key={role} variant={roleColors[role as keyof typeof roleColors] || 'outline'}>
                        {roleLabels[role as keyof typeof roleLabels] || role}
                      </Badge>
                    )) : (
                      <Badge variant="outline">No Role</Badge>
                    )}
                  </div>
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
                <label className="text-sm font-medium">Current Roles</label>
                <div className="flex flex-wrap gap-1 mt-2">
                  {selectedUser.roles.length > 0 ? selectedUser.roles.map(role => (
                    <Badge key={role} variant={roleColors[role as keyof typeof roleColors] || 'outline'}>
                      {roleLabels[role as keyof typeof roleLabels] || role}
                      <button
                        onClick={() => handleRemoveRole(selectedUser.user_id, role)}
                        className="ml-1 text-xs hover:text-destructive"
                      >
                        ×
                      </button>
                    </Badge>
                  )) : (
                    <Badge variant="outline">No Roles</Badge>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Add Role</label>
                <div className="space-y-2">
                  <Button
                    variant="outline"
                    className="w-full justify-start"
                    onClick={() => handleAddRole(selectedUser.user_id, 'jobseeker')}
                    disabled={selectedUser.roles.includes('jobseeker')}
                  >
                    <UserCheck className="h-4 w-4 mr-2" />
                    Job Seeker
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full justify-start"
                    onClick={() => handleAddRole(selectedUser.user_id, 'employer')}
                    disabled={selectedUser.roles.includes('employer')}
                  >
                    <Building2 className="h-4 w-4 mr-2" />
                    Employer
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full justify-start"
                    onClick={() => handleAddRole(selectedUser.user_id, 'hr')}
                    disabled={selectedUser.roles.includes('hr')}
                  >
                    <User className="h-4 w-4 mr-2" />
                    HR Manager
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full justify-start"
                    onClick={() => handleAddRole(selectedUser.user_id, 'admin')}
                    disabled={selectedUser.roles.includes('admin')}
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