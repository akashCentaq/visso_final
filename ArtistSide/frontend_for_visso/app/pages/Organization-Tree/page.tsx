"use client";

import React, { useState, useCallback, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Users,
  Plus,                                                                                                                                             
  Search,
  Download,
  Upload,
  Settings,
  Trash2,
  Edit,
  ChevronDown,
  ChevronRight,
  MoreVertical,
  Network,
  List,
  Grid,
  Share2,
  Mail,
  Phone,
  MapPin,
  Building2,
  UserPlus,
  Maximize2,
  ZoomIn,
  ZoomOut,
  Filter,
} from 'lucide-react';

// Types
interface Employee {
  id: string;
  name: string;
  position: string;
  department: string;
  email: string;
  phone?: string;
  location?: string;
  avatar?: string;
  managerId?: string;
  subordinates: string[];
  level: number;
  employeeType: 'full-time' | 'part-time' | 'contractor';
  startDate: string;
}

interface OrgTreeNode extends Employee {
  children: OrgTreeNode[];
  isExpanded: boolean;
}

// Sample data
const initialEmployees: Employee[] = [
  {
    id: '1',
    name: 'Sarah Johnson',
    position: 'CEO',
    department: 'Executive',
    email: 'sarah.johnson@company.com',
    phone: '+1 (555) 123-4567',
    location: 'New York, NY',
    level: 1,
    subordinates: ['2', '3', '4'],
    employeeType: 'full-time',
    startDate: '2020-01-15',
  },
  {
    id: '2',
    name: 'Michael Chen',
    position: 'CTO',
    department: 'Technology',
    email: 'michael.chen@company.com',
    phone: '+1 (555) 234-5678',
    location: 'San Francisco, CA',
    managerId: '1',
    level: 2,
    subordinates: ['5', '6'],
    employeeType: 'full-time',
    startDate: '2020-03-20',
  },
  {
    id: '3',
    name: 'Emily Rodriguez',
    position: 'CFO',
    department: 'Finance',
    email: 'emily.rodriguez@company.com',
    location: 'New York, NY',
    managerId: '1',
    level: 2,
    subordinates: ['7', '8'],
    employeeType: 'full-time',
    startDate: '2020-05-10',
  },
  {
    id: '4',
    name: 'David Kim',
    position: 'COO',
    department: 'Operations',
    email: 'david.kim@company.com',
    location: 'Chicago, IL',
    managerId: '1',
    level: 2,
    subordinates: ['9'],
    employeeType: 'full-time',
    startDate: '2020-07-01',
  },
  {
    id: '5',
    name: 'Alex Turner',
    position: 'Engineering Manager',
    department: 'Technology',
    email: 'alex.turner@company.com',
    location: 'San Francisco, CA',
    managerId: '2',
    level: 3,
    subordinates: ['10', '11'],
    employeeType: 'full-time',
    startDate: '2021-01-15',
  },
  {
    id: '6',
    name: 'Jessica Wu',
    position: 'Product Manager',
    department: 'Technology',
    email: 'jessica.wu@company.com',
    location: 'San Francisco, CA',
    managerId: '2',
    level: 3,
    subordinates: ['12'],
    employeeType: 'full-time',
    startDate: '2021-03-01',
  },
  {
    id: '7',
    name: 'Robert Smith',
    position: 'Accounting Manager',
    department: 'Finance',
    email: 'robert.smith@company.com',
    location: 'New York, NY',
    managerId: '3',
    level: 3,
    subordinates: [],
    employeeType: 'full-time',
    startDate: '2021-06-15',
  },
  {
    id: '8',
    name: 'Lisa Anderson',
    position: 'Financial Analyst',
    department: 'Finance',
    email: 'lisa.anderson@company.com',
    location: 'New York, NY',
    managerId: '3',
    level: 3,
    subordinates: [],
    employeeType: 'full-time',
    startDate: '2021-08-20',
  },
  {
    id: '9',
    name: 'James Wilson',
    position: 'Operations Manager',
    department: 'Operations',
    email: 'james.wilson@company.com',
    location: 'Chicago, IL',
    managerId: '4',
    level: 3,
    subordinates: [],
    employeeType: 'full-time',
    startDate: '2021-09-10',
  },
  {
    id: '10',
    name: 'Rachel Green',
    position: 'Senior Developer',
    department: 'Technology',
    email: 'rachel.green@company.com',
    location: 'San Francisco, CA',
    managerId: '5',
    level: 4,
    subordinates: [],
    employeeType: 'full-time',
    startDate: '2022-01-15',
  },
  {
    id: '11',
    name: 'Tom Harris',
    position: 'Developer',
    department: 'Technology',
    email: 'tom.harris@company.com',
    location: 'Remote',
    managerId: '5',
    level: 4,
    subordinates: [],
    employeeType: 'contractor',
    startDate: '2022-03-01',
  },
  {
    id: '12',
    name: 'Nina Patel',
    position: 'UX Designer',
    department: 'Technology',
    email: 'nina.patel@company.com',
    location: 'San Francisco, CA',
    managerId: '6',
    level: 4,
    subordinates: [],
    employeeType: 'full-time',
    startDate: '2022-05-20',
  },
];

const OrganizationTree = () => {
  const [employees, setEmployees] = useState<Employee[]>(initialEmployees);
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState<'tree' | 'list' | 'grid'>('tree');
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set(['1']));
  const [filterDepartment, setFilterDepartment] = useState<string>('all');
  const [zoomLevel, setZoomLevel] = useState(100);
  const [draggedEmployee, setDraggedEmployee] = useState<string | null>(null);

  const myTabs: Tab[] = [
    { id: 0, label: "Tab 1", content: <div>Content 1</div> },
    { id: 1, label: "Tab 2", content: <div>Content 2</div> },
  ]

  // Form state for adding/editing employees
  const [formData, setFormData] = useState({
    name: '',
    position: '',
    department: '',
    email: '',
    phone: '',
    location: '',
    managerId: '',
    employeeType: 'full-time' as 'full-time' | 'part-time' | 'contractor',
  });

  // Build tree structure
  const buildTree = useCallback((employeesList: Employee[]): OrgTreeNode[] => {
    const employeeMap = new Map<string, OrgTreeNode>();
    
    employeesList.forEach(emp => {
      employeeMap.set(emp.id, {
        ...emp,
        children: [],
        isExpanded: expandedNodes.has(emp.id),
      });
    });

    const roots: OrgTreeNode[] = [];
    employeeMap.forEach(node => {
      if (node.managerId && employeeMap.has(node.managerId)) {
        employeeMap.get(node.managerId)!.children.push(node);
      } else {
        roots.push(node);
      }
    });

    return roots;
  }, [expandedNodes]);

  // Filter employees
  const filteredEmployees = useMemo(() => {
    return employees.filter(emp => {
      const matchesSearch = 
        emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        emp.position.toLowerCase().includes(searchTerm.toLowerCase()) ||
        emp.department.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesDepartment = 
        filterDepartment === 'all' || emp.department === filterDepartment;
      
      return matchesSearch && matchesDepartment;
    });
  }, [employees, searchTerm, filterDepartment]);

  const orgTree = buildTree(filteredEmployees);

  // Get all departments
  const departments = useMemo(() => {
    return Array.from(new Set(employees.map(emp => emp.department)));
  }, [employees]);

  // Toggle node expansion
  const toggleNode = (nodeId: string) => {
    setExpandedNodes(prev => {
      const newSet = new Set(prev);
      if (newSet.has(nodeId)) {
        newSet.delete(nodeId);
      } else {
        newSet.add(nodeId);
      }
      return newSet;
    });
  };

  // Expand all nodes
  const expandAll = () => {
    setExpandedNodes(new Set(employees.map(emp => emp.id)));
  };

  // Collapse all nodes
  const collapseAll = () => {
    setExpandedNodes(new Set(['1']));
  };

  // Add employee
  const handleAddEmployee = () => {
    const newEmployee: Employee = {
      id: Date.now().toString(),
      ...formData,
      subordinates: [],
      level: formData.managerId 
        ? (employees.find(e => e.id === formData.managerId)?.level || 0) + 1 
        : 1,
      startDate: new Date().toISOString().split('T')[0],
    };

    // Update manager's subordinates
    if (formData.managerId) {
      setEmployees(prev => prev.map(emp => 
        emp.id === formData.managerId
          ? { ...emp, subordinates: [...emp.subordinates, newEmployee.id] }
          : emp
      ));
    }

    setEmployees(prev => [...prev, newEmployee]);
    setIsAddDialogOpen(false);
    resetForm();
  };

  // Update employee
  const handleUpdateEmployee = () => {
    if (!selectedEmployee) return;

    setEmployees(prev => prev.map(emp => 
      emp.id === selectedEmployee.id
        ? { ...emp, ...formData }
        : emp
    ));
    setIsEditDialogOpen(false);
    setSelectedEmployee(null);
    resetForm();
  };

  // Delete employee
  const handleDeleteEmployee = (employeeId: string) => {
    const employee = employees.find(e => e.id === employeeId);
    if (!employee) return;

    // Reassign subordinates to the deleted employee's manager
    const subordinatesToReassign = employees.filter(e => e.managerId === employeeId);
    
    setEmployees(prev => {
      // Remove the employee
      let updated = prev.filter(e => e.id !== employeeId);
      
      // Reassign subordinates
      updated = updated.map(emp => {
        if (subordinatesToReassign.find(s => s.id === emp.id)) {
          return { ...emp, managerId: employee.managerId };
        }
        // Update manager's subordinates list
        if (emp.id === employee.managerId) {
          return {
            ...emp,
            subordinates: emp.subordinates.filter(id => id !== employeeId),
          };
        }
        return emp;
      });
      
      return updated;
    });
  };

  // Drag and drop handlers
  const handleDragStart = (employeeId: string) => {
    setDraggedEmployee(employeeId);
  };

  const handleDrop = (newManagerId: string) => {
    if (!draggedEmployee || draggedEmployee === newManagerId) return;

    const employee = employees.find(e => e.id === draggedEmployee);
    if (!employee) return;

    // Prevent circular references
    const isDescendant = (parentId: string, childId: string): boolean => {
      const parent = employees.find(e => e.id === parentId);
      if (!parent) return false;
      if (parent.subordinates.includes(childId)) return true;
      return parent.subordinates.some(subId => isDescendant(subId, childId));
    };

    if (isDescendant(draggedEmployee, newManagerId)) {
      alert('Cannot move employee to their own subordinate!');
      setDraggedEmployee(null);
      return;
    }

    setEmployees(prev => {
      return prev.map(emp => {
        // Remove from old manager
        if (emp.id === employee.managerId) {
          return {
            ...emp,
            subordinates: emp.subordinates.filter(id => id !== draggedEmployee),
          };
        }
        // Add to new manager
        if (emp.id === newManagerId) {
          return {
            ...emp,
            subordinates: [...emp.subordinates, draggedEmployee],
          };
        }
        // Update the dragged employee
        if (emp.id === draggedEmployee) {
          return {
            ...emp,
            managerId: newManagerId,
            level: (employees.find(e => e.id === newManagerId)?.level || 0) + 1,
          };
        }
        return emp;
      });
    });

    setDraggedEmployee(null);
  };

  const resetForm = () => {
    setFormData({
      name: '',
      position: '',
      department: '',
      email: '',
      phone: '',
      location: '',
      managerId: '',
      employeeType: 'full-time',
    });
  };

  // Export data
  const handleExport = () => {
    const dataStr = JSON.stringify(employees, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
    const exportFileDefaultName = 'organization-tree.json';
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  // Render tree node
  const renderTreeNode = (node: OrgTreeNode, depth: number = 0) => {
    const hasChildren = node.children.length > 0;
    const isExpanded = expandedNodes.has(node.id);

    return (
      <div key={node.id} className="relative">
        <div
          className={`flex items-start gap-2 mb-2 transition-all ${
            depth > 0 ? 'ml-8' : ''
          }`}
          draggable
          onDragStart={() => handleDragStart(node.id)}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.stopPropagation();
            handleDrop(node.id);
          }}
        >
          {/* Connection lines */}
          {depth > 0 && (
            <div className="absolute left-0 top-0 w-8 h-6 border-l-2 border-b-2 border-gray-300 rounded-bl-lg" />
          )}

          {/* Expand/collapse button */}
          <div className="flex-shrink-0 mt-3">
            {hasChildren ? (
              <Button
                variant="ghost"
                size="sm"
                className="h-6 w-6 p-0"
                onClick={() => toggleNode(node.id)}
              >
                {isExpanded ? (
                  <ChevronDown className="h-4 w-4" />
                ) : (
                  <ChevronRight className="h-4 w-4" />
                )}
              </Button>
            ) : (
              <div className="h-6 w-6" />
            )}
          </div>

          {/* Employee card */}
          <Card
            className={`flex-1 hover:shadow-lg transition-all cursor-pointer ${
              selectedEmployee?.id === node.id ? 'ring-2 ring-blue-500' : ''
            } ${draggedEmployee === node.id ? 'opacity-50' : ''}`}
            onClick={() => setSelectedEmployee(node)}
          >
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <Avatar>
                  <AvatarImage src={node.avatar} />
                  <AvatarFallback>
                    {node.name.split(' ').map(n => n[0]).join('')}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h4 className="font-semibold truncate">{node.name}</h4>
                    <Badge variant="outline" className="text-xs">
                      {node.employeeType}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground truncate">
                    {node.position}
                  </p>
                  <div className="flex items-center gap-4 mt-1 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Building2 className="h-3 w-3" />
                      {node.department}
                    </span>
                    {node.location && (
                      <span className="flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        {node.location}
                      </span>
                    )}
                  </div>
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuLabel>Actions</DropdownMenuLabel>
                    <DropdownMenuItem
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedEmployee(node);
                        setFormData({
                          name: node.name,
                          position: node.position,
                          department: node.department,
                          email: node.email,
                          phone: node.phone || '',
                          location: node.location || '',
                          managerId: node.managerId || '',
                          employeeType: node.employeeType,
                        });
                        setIsEditDialogOpen(true);
                      }}
                    >
                      <Edit className="mr-2 h-4 w-4" />
                      Edit
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={(e) => {
                        e.stopPropagation();
                        setFormData({
                          ...formData,
                          managerId: node.id,
                        });
                        setIsAddDialogOpen(true);
                      }}
                    >
                      <UserPlus className="mr-2 h-4 w-4" />
                      Add Subordinate
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      className="text-red-600"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (confirm(`Delete ${node.name}?`)) {
                          handleDeleteEmployee(node.id);
                        }
                      }}
                    >
                      <Trash2 className="mr-2 h-4 w-4" />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Render children */}
        {hasChildren && isExpanded && (
          <div className="relative">
            {node.children.map(child => renderTreeNode(child, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  // Render list view
  const renderListView = () => (
    <div className="space-y-2">
      {filteredEmployees.map(emp => (
        <Card
          key={emp.id}
          className={`hover:shadow-md transition-all cursor-pointer ${
            selectedEmployee?.id === emp.id ? 'ring-2 ring-blue-500' : ''
          }`}
          onClick={() => setSelectedEmployee(emp)}
        >
          <CardContent className="p-4">
            <div className="flex items-center gap-4">
              <Avatar>
                <AvatarImage src={emp.avatar} />
                <AvatarFallback>
                  {emp.name.split(' ').map(n => n[0]).join('')}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 grid grid-cols-1 md:grid-cols-4 gap-2">
                <div>
                  <p className="font-semibold">{emp.name}</p>
                  <p className="text-sm text-muted-foreground">{emp.position}</p>
                </div>
                <div className="flex items-center gap-1 text-sm">
                  <Building2 className="h-4 w-4" />
                  {emp.department}
                </div>
                <div className="flex items-center gap-1 text-sm">
                  <Mail className="h-4 w-4" />
                  {emp.email}
                </div>
                <div className="flex items-center gap-2 justify-end">
                  <Badge variant="outline">{emp.employeeType}</Badge>
                  <Badge variant="secondary">Level {emp.level}</Badge>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );

  // Render grid view
  const renderGridView = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {filteredEmployees.map(emp => (
        <Card
          key={emp.id}
          className={`hover:shadow-lg transition-all cursor-pointer ${
            selectedEmployee?.id === emp.id ? 'ring-2 ring-blue-500' : ''
          }`}
          onClick={() => setSelectedEmployee(emp)}
        >
          <CardContent className="p-4">
            <div className="flex flex-col items-center text-center gap-3">
              <Avatar className="h-16 w-16">
                <AvatarImage src={emp.avatar} />
                <AvatarFallback className="text-lg">
                  {emp.name.split(' ').map(n => n[0]).join('')}
                </AvatarFallback>
              </Avatar>
              <div>
                <h4 className="font-semibold">{emp.name}</h4>
                <p className="text-sm text-muted-foreground">{emp.position}</p>
              </div>
              <div className="w-full space-y-2 text-sm">
                <div className="flex items-center justify-center gap-1">
                  <Building2 className="h-3 w-3" />
                  <span>{emp.department}</span>
                </div>
                {emp.location && (
                  <div className="flex items-center justify-center gap-1">
                    <MapPin className="h-3 w-3" />
                    <span>{emp.location}</span>
                  </div>
                )}
              </div>
              <div className="flex gap-2">
                <Badge variant="outline" className="text-xs">
                  {emp.employeeType}
                </Badge>
                <Badge variant="secondary" className="text-xs">
                  L{emp.level}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <Network className="h-8 w-8" />
              Organization Tree
            </h1>
            <p className="text-muted-foreground mt-1">
              Manage and visualize your organization structure
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={handleExport}>
              <Download className="mr-2 h-4 w-4" />
              Export
            </Button>
            <Button onClick={() => setIsAddDialogOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Add Employee
            </Button>
          </div>
        </div>

        {/* Toolbar */}
        <Card>
          <CardContent className="p-4">
            <div className="flex flex-col lg:flex-row gap-4">
              {/* Search */}
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search employees..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-9"
                  />
                </div>
              </div>

              {/* Department filter */}
              <Select value={filterDepartment} onValueChange={setFilterDepartment}>
                <SelectTrigger className="w-full lg:w-[200px]">
                  <Filter className="mr-2 h-4 w-4" />
                  <SelectValue placeholder="Department" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Departments</SelectItem>
                  {departments.map(dept => (
                    <SelectItem key={dept} value={dept}>
                      {dept}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* View mode */}
              <div className="flex items-center gap-1 border rounded-md p-1">
                <Button
                  variant={viewMode === 'tree' ? 'secondary' : 'ghost'}
                  size="sm"
                  onClick={() => setViewMode('tree')}
                >
                  <Network className="h-4 w-4" />
                </Button>
                <Button
                  variant={viewMode === 'list' ? 'secondary' : 'ghost'}
                  size="sm"
                  onClick={() => setViewMode('list')}
                >
                  <List className="h-4 w-4" />
                </Button>
                <Button
                  variant={viewMode === 'grid' ? 'secondary' : 'ghost'}
                  size="sm"
                  onClick={() => setViewMode('grid')}
                >
                  <Grid className="h-4 w-4" />
                </Button>
              </div>

              {/* Tree controls */}
              {viewMode === 'tree' && (
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm" onClick={expandAll}>
                    Expand All
                  </Button>
                  <Button variant="outline" size="sm" onClick={collapseAll}>
                    Collapse All
                  </Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Main content area */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Tree/List/Grid view */}
          <div className="lg:col-span-2">
            <Card>
              <CardContent className="p-6" style={{ zoom: `${zoomLevel}%` }}>
                {viewMode === 'tree' && (
                  <div className="space-y-2">
                    {orgTree.map(root => renderTreeNode(root))}
                  </div>
                )}
                {viewMode === 'list' && renderListView()}
                {viewMode === 'grid' && renderGridView()}
              </CardContent>
            </Card>

            {/* Zoom controls for tree view */}
            {viewMode === 'tree' && (
              <div className="flex items-center justify-center gap-2 mt-4">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setZoomLevel(Math.max(50, zoomLevel - 10))}
                  disabled={zoomLevel <= 50}
                >
                  <ZoomOut className="h-4 w-4" />
                </Button>
                <span className="text-sm text-muted-foreground min-w-[60px] text-center">
                  {zoomLevel}%
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setZoomLevel(Math.min(150, zoomLevel + 10))}
                  disabled={zoomLevel >= 150}
                >
                  <ZoomIn className="h-4 w-4" />
                </Button>
              </div>
            )}
          </div>

          {/* Employee details sidebar */}
          <div>
            <Card>
              <CardHeader>
                <CardTitle>Employee Details</CardTitle>
              </CardHeader>
              <CardContent>
                {selectedEmployee ? (
                  <div className="space-y-4">
                    <div className="flex flex-col items-center text-center pb-4 border-b">
                      <Avatar className="h-20 w-20 mb-3">
                        <AvatarImage src={selectedEmployee.avatar} />
                        <AvatarFallback className="text-2xl">
                          {selectedEmployee.name.split(' ').map(n => n[0]).join('')}
                        </AvatarFallback>
                      </Avatar>
                      <h3 className="font-semibold text-lg">{selectedEmployee.name}</h3>
                      <p className="text-sm text-muted-foreground">
                        {selectedEmployee.position}
                      </p>
                      <div className="flex gap-2 mt-2">
                        <Badge>{selectedEmployee.department}</Badge>
                        <Badge variant="outline">{selectedEmployee.employeeType}</Badge>
                      </div>
                    </div>

                    <div className="space-y-3 text-sm">
                      <div className="flex items-start gap-2">
                        <Mail className="h-4 w-4 mt-0.5 text-muted-foreground" />
                        <div>
                          <p className="font-medium">Email</p>
                          <p className="text-muted-foreground">{selectedEmployee.email}</p>
                        </div>
                      </div>

                      {selectedEmployee.phone && (
                        <div className="flex items-start gap-2">
                          <Phone className="h-4 w-4 mt-0.5 text-muted-foreground" />
                          <div>
                            <p className="font-medium">Phone</p>
                            <p className="text-muted-foreground">{selectedEmployee.phone}</p>
                          </div>
                        </div>
                      )}

                      {selectedEmployee.location && (
                        <div className="flex items-start gap-2">
                          <MapPin className="h-4 w-4 mt-0.5 text-muted-foreground" />
                          <div>
                            <p className="font-medium">Location</p>
                            <p className="text-muted-foreground">{selectedEmployee.location}</p>
                          </div>
                        </div>
                      )}

                      <div className="flex items-start gap-2">
                        <Building2 className="h-4 w-4 mt-0.5 text-muted-foreground" />
                        <div>
                          <p className="font-medium">Level</p>
                          <p className="text-muted-foreground">Level {selectedEmployee.level}</p>
                        </div>
                      </div>

                      <div className="flex items-start gap-2">
                        <Users className="h-4 w-4 mt-0.5 text-muted-foreground" />
                        <div>
                          <p className="font-medium">Direct Reports</p>
                          <p className="text-muted-foreground">
                            {selectedEmployee.subordinates.length}
                          </p>
                        </div>
                      </div>

                      {selectedEmployee.managerId && (
                        <div className="flex items-start gap-2">
                          <Users className="h-4 w-4 mt-0.5 text-muted-foreground" />
                          <div>
                            <p className="font-medium">Reports To</p>
                            <p className="text-muted-foreground">
                              {employees.find(e => e.id === selectedEmployee.managerId)?.name}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="flex gap-2 pt-4 border-t">
                      <Button
                        className="flex-1"
                        variant="outline"
                        onClick={() => {
                          setFormData({
                            name: selectedEmployee.name,
                            position: selectedEmployee.position,
                            department: selectedEmployee.department,
                            email: selectedEmployee.email,
                            phone: selectedEmployee.phone || '',
                            location: selectedEmployee.location || '',
                            managerId: selectedEmployee.managerId || '',
                            employeeType: selectedEmployee.employeeType,
                          });
                          setIsEditDialogOpen(true);
                        }}
                      >
                        <Edit className="mr-2 h-4 w-4" />
                        Edit
                      </Button>
                      <Button
                        variant="destructive"
                        onClick={() => {
                          if (confirm(`Delete ${selectedEmployee.name}?`)) {
                            handleDeleteEmployee(selectedEmployee.id);
                            setSelectedEmployee(null);
                          }
                        }}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-12 text-muted-foreground">
                    <Users className="h-12 w-12 mx-auto mb-3 opacity-50" />
                    <p>Select an employee to view details</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Statistics */}
            <Card className="mt-4">
              <CardHeader>
                <CardTitle>Statistics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Total Employees</span>
                    <Badge variant="secondary">{employees.length}</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Departments</span>
                    <Badge variant="secondary">{departments.length}</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Management Levels</span>
                    <Badge variant="secondary">
                      {Math.max(...employees.map(e => e.level))}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Add Employee Dialog */}
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Add New Employee</DialogTitle>
              <DialogDescription>
                Add a new employee to the organization
              </DialogDescription>
            </DialogHeader>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="John Doe"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="position">Position *</Label>
                <Input
                  id="position"
                  value={formData.position}
                  onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                  placeholder="Software Engineer"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="department">Department *</Label>
                <Input
                  id="department"
                  value={formData.department}
                  onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                  placeholder="Engineering"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="employeeType">Employee Type *</Label>
                <Select
                  value={formData.employeeType}
                  onValueChange={(value: any) =>
                    setFormData({ ...formData, employeeType: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="full-time">Full-time</SelectItem>
                    <SelectItem value="part-time">Part-time</SelectItem>
                    <SelectItem value="contractor">Contractor</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email *</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="john.doe@company.com"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone</Label>
                <Input
                  id="phone"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="+1 (555) 123-4567"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="location">Location</Label>
                <Input
                  id="location"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  placeholder="San Francisco, CA"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="manager">Reports To</Label>
                <Select
                  value={formData.managerId}
                  onValueChange={(value) => setFormData({ ...formData, managerId: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select manager" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">No manager (Top level)</SelectItem>
                    {employees.map(emp => (
                      <SelectItem key={emp.id} value={emp.id}>
                        {emp.name} - {emp.position}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => {
                  setIsAddDialogOpen(false);
                  resetForm();
                }}
              >
                Cancel
              </Button>
              <Button
                onClick={handleAddEmployee}
                disabled={!formData.name || !formData.position || !formData.department || !formData.email}
              >
                Add Employee
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Edit Employee Dialog */}
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Edit Employee</DialogTitle>
              <DialogDescription>Update employee information</DialogDescription>
            </DialogHeader>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="edit-name">Full Name *</Label>
                <Input
                  id="edit-name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-position">Position *</Label>
                <Input
                  id="edit-position"
                  value={formData.position}
                  onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-department">Department *</Label>
                <Input
                  id="edit-department"
                  value={formData.department}
                  onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-employeeType">Employee Type *</Label>
                <Select
                  value={formData.employeeType}
                  onValueChange={(value: any) =>
                    setFormData({ ...formData, employeeType: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="full-time">Full-time</SelectItem>
                    <SelectItem value="part-time">Part-time</SelectItem>
                    <SelectItem value="contractor">Contractor</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-email">Email *</Label>
                <Input
                  id="edit-email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-phone">Phone</Label>
                <Input
                  id="edit-phone"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-location">Location</Label>
                <Input
                  id="edit-location"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-manager">Reports To</Label>
                <Select
                  value={formData.managerId}
                  onValueChange={(value) => setFormData({ ...formData, managerId: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select manager" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">No manager (Top level)</SelectItem>
                    {employees
                      .filter(emp => emp.id !== selectedEmployee?.id)
                      .map(emp => (
                        <SelectItem key={emp.id} value={emp.id}>
                          {emp.name} - {emp.position}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => {
                  setIsEditDialogOpen(false);
                  setSelectedEmployee(null);
                  resetForm();
                }}
              >
                Cancel
              </Button>
              <Button
                onClick={handleUpdateEmployee}
                disabled={!formData.name || !formData.position || !formData.department || !formData.email}
              >
                Save Changes
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
};

export default OrganizationTree;