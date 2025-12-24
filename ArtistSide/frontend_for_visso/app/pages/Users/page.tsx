'use client';

import PageHeader from '@/components/StageManagement/PageHeader';
import React, { useState } from 'react';
import { useGetUsersQuery, useUpdateUserMutation, useDeleteUserMutation, User } from '@/redux/apis/userApi';
import { useRegisterMutation } from '@/redux/apis/authApi';
import { 
  useGetUsersQuery as useGetExternalUsersQuery, 
  useCreateUserMutation as useCreateExternalUserMutation,
  useUpdateUserMutation as useUpdateExternalUserMutation,
  useDeleteUserMutation as useDeleteExternalUserMutation,
  User as ExternalUser
} from '@/redux/apis/externalUserApi';
import { useGetOrganizationsQuery } from '@/redux/apis/organizationApi';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, AlertCircle, UserPlus, Pencil, Trash2, Mail, User as UserIcon, ShieldAlert, Users, UserCircle, Phone, MapPin } from 'lucide-react';
import { useToast } from '@/app/providers/ToastProvider';
import { useAppSelector } from '@/redux/hooks';

export default function UsersPage() {
    const [activeTab, setActiveTab] = useState('staff');
    const { data: usersData, isLoading, refetch } = useGetUsersQuery();
    const [createUser] = useRegisterMutation();
    const [updateUser] = useUpdateUserMutation();
    const [deleteUser] = useDeleteUserMutation();
    
    // External User API for clients
    const { data: externalUsersData, isLoading: isLoadingExternalUsers, refetch: refetchExternalUsers } = useGetExternalUsersQuery();
    const [createExternalUser] = useCreateExternalUserMutation();
    const [updateExternalUser] = useUpdateExternalUserMutation();
    const [deleteExternalUser] = useDeleteExternalUserMutation();
    
    // Organizations for client creation
    const { data: organizationsData } = useGetOrganizationsQuery();
    
    const { showToast } = useToast();
    
    // Get current user's role from auth state
    // Get current user from localStorage
    const [currentUser, setCurrentUser] = useState<any>(null);

    React.useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            try {
                setCurrentUser(JSON.parse(storedUser));
            } catch (error) {
                console.error('Error parsing user from localStorage:', error);
            }
        }
    }, []);
    const isAdmin = currentUser?.role === 'ADMIN';

    const [createDialogOpen, setCreateDialogOpen] = useState(false);
    const [editDialogOpen, setEditDialogOpen] = useState(false);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState<User | null>(null);

    // Create user form state
    const [newUserEmail, setNewUserEmail] = useState('');
    const [newUserName, setNewUserName] = useState('');
    const [newUserPassword, setNewUserPassword] = useState('');
    const [createError, setCreateError] = useState('');
    const [isCreating, setIsCreating] = useState(false);

    // Edit user form state
    const [editUserEmail, setEditUserEmail] = useState('');
    const [editUserName, setEditUserName] = useState('');
    const [editError, setEditError] = useState('');
    const [isUpdating, setIsUpdating] = useState(false);

    // Delete state
    const [isDeleting, setIsDeleting] = useState(false);

    // Client user states
    const [createClientDialogOpen, setCreateClientDialogOpen] = useState(false);
    const [editClientDialogOpen, setEditClientDialogOpen] = useState(false);
    const [deleteClientDialogOpen, setDeleteClientDialogOpen] = useState(false);
    const [selectedClient, setSelectedClient] = useState<ExternalUser | null>(null);
    
    // Create client form state
    const [newClientEmail, setNewClientEmail] = useState('');
    const [newClientFullName, setNewClientFullName] = useState('');
    const [newClientPassword, setNewClientPassword] = useState('');
    const [newClientPhone, setNewClientPhone] = useState('');
    const [newClientAddress, setNewClientAddress] = useState('');
    const [newClientOrganizationId, setNewClientOrganizationId] = useState('');
    const [createClientError, setCreateClientError] = useState('');
    const [isCreatingClient, setIsCreatingClient] = useState(false);
    
    // Edit client form state
    const [editClientEmail, setEditClientEmail] = useState('');
    const [editClientFullName, setEditClientFullName] = useState('');
    const [editClientPhone, setEditClientPhone] = useState('');
    const [editClientAddress, setEditClientAddress] = useState('');
    const [editClientError, setEditClientError] = useState('');
    const [isUpdatingClient, setIsUpdatingClient] = useState(false);
    
    // Delete client state
    const [isDeletingClient, setIsDeletingClient] = useState(false);

    const users = usersData?.users || [];
    const externalUsers = externalUsersData?.users || [];
    const organizations = organizationsData?.organizations || [];

    const handleCreateUser = async (e: React.FormEvent) => {
        e.preventDefault();
        setCreateError('');

        if (!newUserEmail.trim() || !newUserName.trim() || !newUserPassword.trim()) {
            setCreateError('All fields are required');
            return;
        }

        // Basic email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(newUserEmail)) {
            setCreateError('Please enter a valid email address');
            return;
        }

        if (newUserPassword.length < 6) {
            setCreateError('Password must be at least 6 characters long');
            return;
        }

        setIsCreating(true);

        try {
            const result = await createUser({
                email: newUserEmail,
                name: newUserName,
                password: newUserPassword,
                role: 'ARTIST',
                organisationId: '1'
            }).unwrap();

            showToast(result.msg || 'User created successfully', 'success');

            setCreateDialogOpen(false);
            setNewUserEmail('');
            setNewUserName('');
            setNewUserPassword('');
            refetch();
        } catch (err: any) {
            setCreateError(err?.data?.msg || 'Failed to create user');
        } finally {
            setIsCreating(false);
        }
    };

    const handleEditUser = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedUser) return;

        setEditError('');

        if (!editUserEmail.trim() || !editUserName.trim()) {
            setEditError('Email and name are required');
            return;
        }

        // Basic email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(editUserEmail)) {
            setEditError('Please enter a valid email address');
            return;
        }

        setIsUpdating(true);

        try {
            const result = await updateUser({
                id: selectedUser.id,
                data: {
                    email: editUserEmail,
                    name: editUserName,
                }
            }).unwrap();

            showToast(result.msg || 'User updated successfully', 'success');

            setEditDialogOpen(false);
            setSelectedUser(null);
            refetch();
        } catch (err: any) {
            setEditError(err?.data?.msg || 'Failed to update user');
        } finally {
            setIsUpdating(false);
        }
    };

    const handleDeleteUser = async () => {
        if (!selectedUser) return;

        setIsDeleting(true);

        try {
            const result = await deleteUser(selectedUser.id).unwrap();

            showToast(result.msg || 'User deleted successfully', 'success');

            setDeleteDialogOpen(false);
            setSelectedUser(null);
            refetch();
        } catch (err: any) {
            showToast(err?.data?.msg || 'Failed to delete user', 'error');
        } finally {
            setIsDeleting(false);
        }
    };

    const openEditDialog = (user: User) => {
        setSelectedUser(user);
        setEditUserEmail(user.email);
        setEditUserName(user.name);
        setEditError('');
        setEditDialogOpen(true);
    };

    const openDeleteDialog = (user: User) => {
        setSelectedUser(user);
        setDeleteDialogOpen(true);
    };

    // Client user handlers
    const handleCreateClient = async (e: React.FormEvent) => {
        e.preventDefault();
        setCreateClientError('');

        if (!newClientEmail.trim() || !newClientFullName.trim() || !newClientPassword.trim() || !newClientOrganizationId) {
            setCreateClientError('Email, full name, password, and organization are required');
            return;
        }

        // Basic email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(newClientEmail)) {
            setCreateClientError('Please enter a valid email address');
            return;
        }

        if (newClientPassword.length < 6) {
            setCreateClientError('Password must be at least 6 characters long');
            return;
        }

        setIsCreatingClient(true);

        try {
            const result = await createExternalUser({
                email: newClientEmail,
                full_name: newClientFullName,
                password: newClientPassword,
                role: 'client',
                phone: newClientPhone || undefined,
                address: newClientAddress || undefined,
                organization_id: parseInt(newClientOrganizationId),
            } as any).unwrap();

            showToast(result.message || 'Client created successfully', 'success');

            setCreateClientDialogOpen(false);
            setNewClientEmail('');
            setNewClientFullName('');
            setNewClientPassword('');
            setNewClientPhone('');
            setNewClientAddress('');
            setNewClientOrganizationId('');
            refetchExternalUsers();
        } catch (err: any) {
            setCreateClientError(err?.data?.message || 'Failed to create client');
        } finally {
            setIsCreatingClient(false);
        }
    };

    const handleEditClient = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedClient) return;

        setEditClientError('');

        if (!editClientEmail.trim() || !editClientFullName.trim()) {
            setEditClientError('Email and full name are required');
            return;
        }

        // Basic email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(editClientEmail)) {
            setEditClientError('Please enter a valid email address');
            return;
        }

        setIsUpdatingClient(true);

        try {
            const result = await updateExternalUser({
                id: selectedClient.id,
                data: {
                    email: editClientEmail,
                    full_name: editClientFullName,
                    phone: editClientPhone || undefined,
                    address: editClientAddress || undefined,
                }
            }).unwrap();

            showToast(result.message || 'Client updated successfully', 'success');

            setEditClientDialogOpen(false);
            setSelectedClient(null);
            refetchExternalUsers();
        } catch (err: any) {
            setEditClientError(err?.data?.message || 'Failed to update client');
        } finally {
            setIsUpdatingClient(false);
        }
    };

    const handleDeleteClient = async () => {
        if (!selectedClient) return;

        setIsDeletingClient(true);

        try {
            const result = await deleteExternalUser(selectedClient.id).unwrap();

            showToast(result.message || 'Client deleted successfully', 'success');

            setDeleteClientDialogOpen(false);
            setSelectedClient(null);
            refetchExternalUsers();
        } catch (err: any) {
            showToast(err?.data?.message || 'Failed to delete client', 'error');
        } finally {
            setIsDeletingClient(false);
        }
    };

    const openEditClientDialog = (client: ExternalUser) => {
        setSelectedClient(client);
        setEditClientEmail(client.email);
        setEditClientFullName(client.full_name || '');
        setEditClientPhone(client.phone || '');
        setEditClientAddress(client.address || '');
        setEditClientError('');
        setEditClientDialogOpen(true);
    };

    const openDeleteClientDialog = (client: ExternalUser) => {
        setSelectedClient(client);
        setDeleteClientDialogOpen(true);
    };

    return (
        <div className="h-screen bg-gray-50 flex flex-col">
            <PageHeader 
                totalOrders={users.length} 
                totalStages={0} 
                title="Users" 
                description="Manage your users" 
            />

            <div className="flex-1 overflow-y-auto p-6">
                <div className="max-w-7xl mx-auto">
                    {/* Tabs */}
                    <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full mb-6">
                        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border border-gray-200 dark:border-gray-700">
                            <TabsList className="grid w-full max-w-md grid-cols-2">
                                <TabsTrigger value="staff" className="gap-2">
                                    <Users className="h-4 w-4" />
                                    Staff
                                </TabsTrigger>
                                <TabsTrigger value="client" className="gap-2">
                                    <UserCircle className="h-4 w-4" />
                                    Client
                                </TabsTrigger>
                            </TabsList>
                        </div>

                        {/* Staff Tab Content */}
                        <TabsContent value="staff" className="mt-6">
                    <div className="flex justify-between items-center mb-6">
                        <div>
                            <h2 className="text-2xl font-bold text-gray-900">User Management</h2>
                            <p className="text-gray-600 mt-1">
                                Total Users: {users.length}
                            </p>
                        </div>
                        {isAdmin && (
                            <Button 
                                onClick={() => {
                                    setNewUserEmail('');
                                    setNewUserName('');
                                    setNewUserPassword('');
                                    setCreateError('');
                                    setCreateDialogOpen(true);
                                }}
                                className="flex items-center gap-2"
                            >
                                <UserPlus className="w-4 h-4" />
                                Add New User
                            </Button>
                        )}
                    </div>

                    {!isAdmin && (
                        <Alert className="mb-6">
                            <ShieldAlert className="h-4 w-4" />
                            <AlertDescription>
                                You have view-only access. Only administrators can create, edit, or delete users.
                            </AlertDescription>
                        </Alert>
                    )}

                    {isLoading ? (
                        <div className="flex justify-center items-center py-12">
                            <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
                        </div>
                    ) : users.length === 0 ? (
                        <Card className="p-12 text-center">
                            <UserIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                            <h3 className="text-lg font-semibold text-gray-900 mb-2">No users found</h3>
                            <p className="text-gray-600 mb-4">{isAdmin ? 'Get started by creating your first user' : 'No users available to display'}</p>
                            {isAdmin && (
                                <Button onClick={() => setCreateDialogOpen(true)}>
                                    <UserPlus className="w-4 h-4 mr-2" />
                                    Add User
                                </Button>
                            )}
                        </Card>
                    ) : (
                        <div className="bg-white rounded-lg shadow overflow-hidden">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Name
                                        </th>
                                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Email
                                        </th>
                                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Role
                                        </th>
                                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Organization
                                        </th>
                                        <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {users.map((user) => (
                                        <tr key={user.id} className="hover:bg-gray-50 transition-colors">
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center">
                                                    <UserIcon className="w-5 h-5 text-gray-400 mr-3" />
                                                    <div className="text-sm font-medium text-gray-900">
                                                        {user.name}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center text-sm text-gray-600">
                                                    <Mail className="w-4 h-4 mr-2 text-gray-400" />
                                                    {user.email}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                                                    {user.role}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                                {user.organisation?.name || '-'}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                {isAdmin ? (
                                                    <div className="flex items-center justify-end gap-2">
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                            onClick={() => openEditDialog(user)}
                                                            className="flex items-center gap-1"
                                                        >
                                                            <Pencil className="w-4 h-4" />
                                                            Edit
                                                        </Button>
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                            onClick={() => openDeleteDialog(user)}
                                                            className="flex items-center gap-1 text-red-600 hover:text-red-700 hover:bg-red-50"
                                                        >
                                                            <Trash2 className="w-4 h-4" />
                                                            Delete
                                                        </Button>
                                                    </div>
                                                ) : (
                                                    <span className="text-gray-400 text-xs">View only</span>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                        </TabsContent>

                        {/* Client Tab Content */}
                        <TabsContent value="client" className="mt-6">
                            <div className="flex justify-between items-center mb-6">
                                <div>
                                    <h2 className="text-2xl font-bold text-gray-900">Client Management</h2>
                                    <p className="text-gray-600 mt-1">
                                        Total Clients: {externalUsers.length}
                                    </p>
                                </div>
                                {isAdmin && (
                                    <Button 
                                        onClick={() => {
                                            setNewClientEmail('');
                                            setNewClientFullName('');
                                            setNewClientPassword('');
                                            setNewClientPhone('');
                                            setNewClientAddress('');
                                            setNewClientOrganizationId('');
                                            setCreateClientError('');
                                            setCreateClientDialogOpen(true);
                                        }}
                                        className="flex items-center gap-2"
                                    >
                                        <UserPlus className="w-4 h-4" />
                                        Add New Client
                                    </Button>
                                )}
                            </div>

                            {!isAdmin && (
                                <Alert className="mb-6">
                                    <ShieldAlert className="h-4 w-4" />
                                    <AlertDescription>
                                        You have view-only access. Only administrators can create, edit, or delete clients.
                                    </AlertDescription>
                                </Alert>
                            )}

                            {isLoadingExternalUsers ? (
                                <div className="flex justify-center items-center py-12">
                                    <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
                                </div>
                            ) : externalUsers.length === 0 ? (
                                <Card className="p-12 text-center">
                                    <UserCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                                    <h3 className="text-lg font-semibold text-gray-900 mb-2">No clients found</h3>
                                    <p className="text-gray-600 mb-4">{isAdmin ? 'Get started by creating your first client' : 'No clients available to display'}</p>
                                    {isAdmin && (
                                        <Button onClick={() => setCreateClientDialogOpen(true)}>
                                            <UserPlus className="w-4 h-4 mr-2" />
                                            Add Client
                                        </Button>
                                    )}
                                </Card>
                            ) : (
                                <div className="bg-white rounded-lg shadow overflow-hidden">
                                    <table className="min-w-full divide-y divide-gray-200">
                                        <thead className="bg-gray-50">
                                            <tr>
                                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Full Name
                                                </th>
                                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Email
                                                </th>
                                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Phone
                                                </th>
                                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Status
                                                </th>
                                                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                    Actions
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="bg-white divide-y divide-gray-200">
                                            {externalUsers.map((client) => (
                                                <tr key={client.id} className="hover:bg-gray-50 transition-colors">
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="flex items-center">
                                                            <UserCircle className="w-5 h-5 text-gray-400 mr-3" />
                                                            <div className="text-sm font-medium text-gray-900">
                                                                {client.full_name || '-'}
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="flex items-center text-sm text-gray-600">
                                                            <Mail className="w-4 h-4 mr-2 text-gray-400" />
                                                            {client.email}
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="flex items-center text-sm text-gray-600">
                                                            {client.phone ? (
                                                                <>
                                                                    <Phone className="w-4 h-4 mr-2 text-gray-400" />
                                                                    {client.phone}
                                                                </>
                                                            ) : (
                                                                <span className="text-gray-400">-</span>
                                                            )}
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                                            client.is_active 
                                                                ? 'bg-green-100 text-green-800' 
                                                                : 'bg-red-100 text-red-800'
                                                        }`}>
                                                            {client.is_active ? 'Active' : 'Inactive'}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                        {isAdmin ? (
                                                            <div className="flex items-center justify-end gap-2">
                                                                <Button
                                                                    variant="outline"
                                                                    size="sm"
                                                                    onClick={() => openEditClientDialog(client)}
                                                                    className="flex items-center gap-1"
                                                                >
                                                                    <Pencil className="w-4 h-4" />
                                                                    Edit
                                                                </Button>
                                                                <Button
                                                                    variant="outline"
                                                                    size="sm"
                                                                    onClick={() => openDeleteClientDialog(client)}
                                                                    className="flex items-center gap-1 text-red-600 hover:text-red-700 hover:bg-red-50"
                                                                >
                                                                    <Trash2 className="w-4 h-4" />
                                                                    Delete
                                                                </Button>
                                                            </div>
                                                        ) : (
                                                            <span className="text-gray-400 text-xs">View only</span>
                                                        )}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </TabsContent>
                    </Tabs>
                </div>
            </div>

            {/* Create User Dialog */}
            <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
                <DialogContent className="sm:max-w-[500px]">
                    <DialogHeader>
                        <DialogTitle>Create New User</DialogTitle>
                        <DialogDescription>
                            Add a new user to your organization. Role will be set to ARTIST by default.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleCreateUser}>
                        <div className="space-y-4 py-4">
                            {createError && (
                                <Alert variant="destructive">
                                    <AlertCircle className="h-4 w-4" />
                                    <AlertDescription>{createError}</AlertDescription>
                                </Alert>
                            )}
                            
                            <div className="space-y-2">
                                <Label htmlFor="name">Name *</Label>
                                <Input
                                    id="name"
                                    placeholder="Enter user name"
                                    value={newUserName}
                                    onChange={(e) => setNewUserName(e.target.value)}
                                    disabled={isCreating}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="email">Email *</Label>
                                <Input
                                    id="email"
                                    type="email"
                                    placeholder="Enter email address"
                                    value={newUserEmail}
                                    onChange={(e) => setNewUserEmail(e.target.value)}
                                    disabled={isCreating}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="password">Password *</Label>
                                <Input
                                    id="password"
                                    type="password"
                                    placeholder="Enter password (min 6 characters)"
                                    value={newUserPassword}
                                    onChange={(e) => setNewUserPassword(e.target.value)}
                                    disabled={isCreating}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label>Role</Label>
                                <Input
                                    value="ARTIST"
                                    disabled
                                    className="bg-gray-50"
                                />
                                <p className="text-xs text-gray-500">
                                    Default role for all new users
                                </p>
                            </div>
                        </div>

                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setCreateDialogOpen(false)}
                                disabled={isCreating}
                            >
                                Cancel
                            </Button>
                            <Button type="submit" disabled={isCreating}>
                                {isCreating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                Create User
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Edit User Dialog */}
            <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
                <DialogContent className="sm:max-w-[500px]">
                    <DialogHeader>
                        <DialogTitle>Edit User</DialogTitle>
                        <DialogDescription>
                            Update user information
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleEditUser}>
                        <div className="space-y-4 py-4">
                            {editError && (
                                <Alert variant="destructive">
                                    <AlertCircle className="h-4 w-4" />
                                    <AlertDescription>{editError}</AlertDescription>
                                </Alert>
                            )}
                            
                            <div className="space-y-2">
                                <Label htmlFor="edit-name">Name *</Label>
                                <Input
                                    id="edit-name"
                                    placeholder="Enter user name"
                                    value={editUserName}
                                    onChange={(e) => setEditUserName(e.target.value)}
                                    disabled={isUpdating}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="edit-email">Email *</Label>
                                <Input
                                    id="edit-email"
                                    type="email"
                                    placeholder="Enter email address"
                                    value={editUserEmail}
                                    onChange={(e) => setEditUserEmail(e.target.value)}
                                    disabled={isUpdating}
                                />
                            </div>
                        </div>

                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setEditDialogOpen(false)}
                                disabled={isUpdating}
                            >
                                Cancel
                            </Button>
                            <Button type="submit" disabled={isUpdating}>
                                {isUpdating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                Update User
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation Dialog */}
            <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                        <DialogTitle>Delete User</DialogTitle>
                        <DialogDescription>
                            Are you sure you want to delete this user? This action cannot be undone.
                        </DialogDescription>
                    </DialogHeader>
                    {selectedUser && (
                        <div className="py-4">
                            <div className="bg-gray-50 p-4 rounded-lg space-y-2">
                                <p className="font-semibold">{selectedUser.name}</p>
                                <p className="text-sm text-gray-600">{selectedUser.email}</p>
                                <p className="text-sm text-gray-600">Role: {selectedUser.role}</p>
                            </div>
                        </div>
                    )}
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setDeleteDialogOpen(false)}
                            disabled={isDeleting}
                        >
                            Cancel
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={handleDeleteUser}
                            disabled={isDeleting}
                        >
                            {isDeleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Delete User
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Create Client Dialog */}
            <Dialog open={createClientDialogOpen} onOpenChange={setCreateClientDialogOpen}>
                <DialogContent className="sm:max-w-[500px]">
                    <DialogHeader>
                        <DialogTitle>Create New Client</DialogTitle>
                        <DialogDescription>
                            Add a new client user to your organization. Role will be set to CLIENT by default.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleCreateClient}>
                        <div className="space-y-4 py-4">
                            {createClientError && (
                                <Alert variant="destructive">
                                    <AlertCircle className="h-4 w-4" />
                                    <AlertDescription>{createClientError}</AlertDescription>
                                </Alert>
                            )}
                            
                            <div className="space-y-2">
                                <Label htmlFor="client-fullname">Full Name *</Label>
                                <Input
                                    id="client-fullname"
                                    placeholder="Enter full name"
                                    value={newClientFullName}
                                    onChange={(e) => setNewClientFullName(e.target.value)}
                                    disabled={isCreatingClient}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="client-email">Email *</Label>
                                <Input
                                    id="client-email"
                                    type="email"
                                    placeholder="Enter email address"
                                    value={newClientEmail}
                                    onChange={(e) => setNewClientEmail(e.target.value)}
                                    disabled={isCreatingClient}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="client-password">Password *</Label>
                                <Input
                                    id="client-password"
                                    type="password"
                                    placeholder="Enter password (min 6 characters)"
                                    value={newClientPassword}
                                    onChange={(e) => setNewClientPassword(e.target.value)}
                                    disabled={isCreatingClient}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="client-organization">Organization *</Label>
                                <Select 
                                    value={newClientOrganizationId} 
                                    onValueChange={setNewClientOrganizationId}
                                    disabled={isCreatingClient}
                                >
                                    <SelectTrigger id="client-organization">
                                        <SelectValue placeholder="Select an organization" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {organizations.map((org) => (
                                            <SelectItem key={org.id} value={org.id.toString()}>
                                                {org.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <p className="text-xs text-gray-500">
                                    Select the organization this client belongs to
                                </p>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="client-phone">Phone</Label>
                                <Input
                                    id="client-phone"
                                    type="tel"
                                    placeholder="Enter phone number"
                                    value={newClientPhone}
                                    onChange={(e) => setNewClientPhone(e.target.value)}
                                    disabled={isCreatingClient}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="client-address">Address</Label>
                                <Input
                                    id="client-address"
                                    placeholder="Enter address"
                                    value={newClientAddress}
                                    onChange={(e) => setNewClientAddress(e.target.value)}
                                    disabled={isCreatingClient}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label>Role</Label>
                                <Input
                                    value="CLIENT"
                                    disabled
                                    className="bg-gray-50"
                                />
                                <p className="text-xs text-gray-500">
                                    Default role for all new clients
                                </p>
                            </div>
                        </div>

                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setCreateClientDialogOpen(false)}
                                disabled={isCreatingClient}
                            >
                                Cancel
                            </Button>
                            <Button type="submit" disabled={isCreatingClient}>
                                {isCreatingClient && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                Create Client
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Edit Client Dialog */}
            <Dialog open={editClientDialogOpen} onOpenChange={setEditClientDialogOpen}>
                <DialogContent className="sm:max-w-[500px]">
                    <DialogHeader>
                        <DialogTitle>Edit Client</DialogTitle>
                        <DialogDescription>
                            Update client information
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleEditClient}>
                        <div className="space-y-4 py-4">
                            {editClientError && (
                                <Alert variant="destructive">
                                    <AlertCircle className="h-4 w-4" />
                                    <AlertDescription>{editClientError}</AlertDescription>
                                </Alert>
                            )}
                            
                            <div className="space-y-2">
                                <Label htmlFor="edit-client-fullname">Full Name *</Label>
                                <Input
                                    id="edit-client-fullname"
                                    placeholder="Enter full name"
                                    value={editClientFullName}
                                    onChange={(e) => setEditClientFullName(e.target.value)}
                                    disabled={isUpdatingClient}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="edit-client-email">Email *</Label>
                                <Input
                                    id="edit-client-email"
                                    type="email"
                                    placeholder="Enter email address"
                                    value={editClientEmail}
                                    onChange={(e) => setEditClientEmail(e.target.value)}
                                    disabled={isUpdatingClient}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="edit-client-phone">Phone</Label>
                                <Input
                                    id="edit-client-phone"
                                    type="tel"
                                    placeholder="Enter phone number"
                                    value={editClientPhone}
                                    onChange={(e) => setEditClientPhone(e.target.value)}
                                    disabled={isUpdatingClient}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="edit-client-address">Address</Label>
                                <Input
                                    id="edit-client-address"
                                    placeholder="Enter address"
                                    value={editClientAddress}
                                    onChange={(e) => setEditClientAddress(e.target.value)}
                                    disabled={isUpdatingClient}
                                />
                            </div>
                        </div>

                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setEditClientDialogOpen(false)}
                                disabled={isUpdatingClient}
                            >
                                Cancel
                            </Button>
                            <Button type="submit" disabled={isUpdatingClient}>
                                {isUpdatingClient && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                Update Client
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Delete Client Confirmation Dialog */}
            <Dialog open={deleteClientDialogOpen} onOpenChange={setDeleteClientDialogOpen}>
                <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                        <DialogTitle>Delete Client</DialogTitle>
                        <DialogDescription>
                            Are you sure you want to delete this client? This action cannot be undone.
                        </DialogDescription>
                    </DialogHeader>
                    {selectedClient && (
                        <div className="py-4">
                            <div className="bg-gray-50 p-4 rounded-lg space-y-2">
                                <p className="font-semibold">{selectedClient.full_name || 'N/A'}</p>
                                <p className="text-sm text-gray-600">{selectedClient.email}</p>
                                <p className="text-sm text-gray-600">Role: {selectedClient.role.toUpperCase()}</p>
                                {selectedClient.phone && (
                                    <p className="text-sm text-gray-600">Phone: {selectedClient.phone}</p>
                                )}
                            </div>
                        </div>
                    )}
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setDeleteClientDialogOpen(false)}
                            disabled={isDeletingClient}
                        >
                            Cancel
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={handleDeleteClient}
                            disabled={isDeletingClient}
                        >
                            {isDeletingClient && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Delete Client
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}