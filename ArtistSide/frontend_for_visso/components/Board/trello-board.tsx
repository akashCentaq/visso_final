"use client";

import * as React from "react";
import { Plus, MoreHorizontal, GripVertical, X, Info, Check, Trash2, Edit2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/input";
import DialogStickyFooterDemo from "../OrderDetailsDialogSmall";
import { useAddToListMutation, useRemoveFromListMutation } from "@/redux/apis/orderApi";
import { 
  List, 
  useGetUserListsQuery, 
  useCreateListMutation, 
  useUpdateListMutation,
  useDeleteListMutation 
} from "@/redux/apis/listApi";
import { Order } from "@/redux/apis/orderApi";
import OrderDetailsDialog from "../OrderDetailsDialogSmall";

interface CardItem {
  id: string;
  title: string;
  description?: string;
  duration?: string;
  color?: string;
  orderId?: string;
}

interface DragState {
  isDragging: boolean;
  draggedCard: CardItem | null;
  sourceListId: string | null;
}

interface TrelloBoardProps {
  onTaskDrop?: (task: CardItem, listId: string) => void;
  externalDraggedTask?: any;
  userLists: List[];
  orders: Order[];
}

const TASK_COLORS = [
  "bg-blue-500",
  "bg-green-500",
  "bg-purple-500",
  "bg-orange-500",
  "bg-pink-500",
  "bg-red-500",
  "bg-yellow-500",
  "bg-indigo-500",
  "bg-teal-500",
  "bg-cyan-500",
];

// Get consistent color based on task ID (hash function)
const getColorFromId = (id: string): string => {
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = id.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % TASK_COLORS.length;
  return TASK_COLORS[index];
};

const calculateDuration = (startTime?: string | null, endTime?: string | null): string => {
  if (!startTime || !endTime) return "";
  
  try {
    const start = new Date(startTime);
    const end = new Date(endTime);
    const durationInMinutes = Math.floor((end.getTime() - start.getTime()) / (1000 * 60));
    return durationInMinutes > 0 ? `${durationInMinutes}m` : "";
  } catch (error) {
    return "";
  }
};

export default function TrelloBoard({ 
  onTaskDrop, 
  externalDraggedTask,
  userLists,
  orders 
}: TrelloBoardProps) {
  const [addToList, { isLoading: isAdding }] = useAddToListMutation();
  const [removeFromList, { isLoading: isRemoving }] = useRemoveFromListMutation();
  const [createList, { isLoading: isCreating }] = useCreateListMutation();
  const [updateList, { isLoading: isUpdating }] = useUpdateListMutation();
  const [deleteList, { isLoading: isDeleting }] = useDeleteListMutation();
  
  const user = typeof window !== 'undefined' ? localStorage.getItem('user') : null;
  const userId = user ? JSON.parse(user).id : '';
  
  const {
    data: userListsResponse,
    isLoading: listsLoading,
    error: listsError,
    refetch: refetchUserLists
  } = useGetUserListsQuery(userId || "", {
    skip: !userId,
  });

  const [dragState, setDragState] = React.useState<DragState>({
    isDragging: false,
    draggedCard: null,
    sourceListId: null,
  });

  const [isAddingList, setIsAddingList] = React.useState(false);
  const [newListName, setNewListName] = React.useState("");
  const [editingListId, setEditingListId] = React.useState<string | null>(null);
  const [editingListName, setEditingListName] = React.useState("");

  const listsWithCards = React.useMemo(() => {
    // Ensure userLists is an array before mapping
    if (!userLists || !Array.isArray(userLists)) {
      return [];
    }

    return userLists.map(list => {
      const listOrders = list.orders || [];
      
      const cards: CardItem[] = listOrders.map(order => ({
        id: `card-${order.id}`,
        orderId: order.id,
        title: order.title,
        description: order.description || "",
        duration: calculateDuration(order.startTime, order.endTime) || 
                  calculateDuration(order.scheduledStartTime, order.scheduledEndTime),
        color: getColorFromId(order.id), // ← Consistent color
      }));

      return {
        id: list.id,
        title: list.name,
        cards,
      };
    });
  }, [userLists]);

  const handleCardDragStart = (card: CardItem, listId: string) => {
    setDragState({
      isDragging: true,
      draggedCard: card,
      sourceListId: listId,
    });
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = async (e: React.DragEvent, targetListId: string) => {
    e.preventDefault();
    e.stopPropagation();

    const externalTaskData = e.dataTransfer.getData("external-task");
    
    if (externalTaskData) {
      // Dragging from sidebar
      try {
        const externalTask = JSON.parse(externalTaskData);
        console.log("Dropping external task:", externalTask, "to list:", targetListId);
        
        const result = await addToList({
          id: externalTask.id,
          data: { listId: targetListId }
        }).unwrap();

        await refetchUserLists();

        console.log("Order added to list successfully:", result);

        if (onTaskDrop) {
          onTaskDrop(externalTask, targetListId);
        }
      } catch (error) {
        console.error("Error adding task to list:", error);
      }
    } else if (dragState.draggedCard && dragState.sourceListId && dragState.draggedCard.orderId) {
      // Dragging between lists within board
      console.log("Moving card from list:", dragState.sourceListId, "to list:", targetListId);
      
      if (dragState.sourceListId !== targetListId) {
        try {
          await removeFromList(dragState.draggedCard.orderId).unwrap();
          await addToList({
            id: dragState.draggedCard.orderId,
            data: { listId: targetListId }
          }).unwrap();

          await refetchUserLists();

          console.log("Task moved between lists successfully");
        } catch (error) {
          console.error("Error moving task between lists:", error);
        }
      }

      setDragState({
        isDragging: false,
        draggedCard: null,
        sourceListId: null,
      });
    }
  };

  const handleDragEnd = () => {
    setDragState({
      isDragging: false,
      draggedCard: null,
      sourceListId: null,
    });
  };

  const removeCard = async (listId: string, cardId: string, orderId?: string) => {
    if (!orderId) return;
    
    try {
      const result = await removeFromList(orderId).unwrap();
      console.log("Order removed from list successfully:", result);
    } catch (error) {
      console.error("Error removing card from list:", error);
    }
  };

  // Add new list
  const handleAddList = () => {
    setIsAddingList(true);
    setNewListName("");
  };

  const handleCreateList = async () => {
    if (!newListName.trim() || !userId) return;

    try {
      await createList({
        name: newListName.trim(),
      }).unwrap();

      setIsAddingList(false);
      setNewListName("");
      console.log("List created successfully");
    } catch (error) {
      console.error("Error creating list:", error);
    }
  };

  const handleCancelAddList = () => {
    setIsAddingList(false);
    setNewListName("");
  };

  // Edit list name
  const startEditingList = (listId: string, currentName: string) => {
    setEditingListId(listId);
    setEditingListName(currentName);
  };

  const handleUpdateListName = async (listId: string) => {
    if (!editingListName.trim()) return;

    try {
      await updateList({
        id: listId,
        data: { name: editingListName.trim() },
      }).unwrap();

      setEditingListId(null);
      setEditingListName("");
      console.log("List name updated successfully");
    } catch (error) {
      console.error("Error updating list name:", error);
    }
  };

  const handleCancelEdit = () => {
    setEditingListId(null);
    setEditingListName("");
  };

  // Delete list
  const handleDeleteList = async (listId: string) => {
    if (!confirm("Are you sure you want to delete this list? All tasks will be moved back to unscheduled.")) {
      return;
    }

    try {
      await deleteList(listId).unwrap();
      console.log("List deleted successfully");
    } catch (error) {
      console.error("Error deleting list:", error);
    }
  };

  return (
    <div className="flex h-screen flex-col bg-white">
      <header className="flex items-center justify-between border-b bg-white px-6 py-6">
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl font-bold text-gray-900">My Trello board</h1>
          <h1 className="text-sm text-gray-600">Drag the task to your board</h1>
        </div>
      </header>

      <ScrollArea className="flex-1 bg-gray-50">
        <div className="flex gap-4 p-6 h-[calc(100vh-120px)]">
          {listsWithCards.map((list) => (
            <div
              key={list.id}
              className="w-72 shrink-0 rounded-lg bg-white border border-gray-200 flex flex-col h-full"
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, list.id)}
            >
              {/* List Header */}
              <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3 flex-shrink-0">
                <div className="flex items-center gap-2 flex-1 min-w-0">
                  <GripVertical className="h-4 w-4 text-gray-400 flex-shrink-0" />
                  
                  {editingListId === list.id ? (
                    <div className="flex items-center gap-2 flex-1">
                      <Input
                        value={editingListName}
                        onChange={(e) => setEditingListName(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleUpdateListName(list.id);
                          if (e.key === 'Escape') handleCancelEdit();
                        }}
                        className="h-8 text-sm"
                        autoFocus
                      />
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-7 w-7"
                        onClick={() => handleUpdateListName(list.id)}
                        disabled={isUpdating}
                      >
                        <Check className="h-4 w-4 text-green-600" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-7 w-7"
                        onClick={handleCancelEdit}
                      >
                        <X className="h-4 w-4 text-red-600" />
                      </Button>
                    </div>
                  ) : (
                    <>
                      <h2 className="font-semibold text-gray-900 truncate flex-1">{list.title}</h2>
                      <span className="text-xs text-gray-500 flex-shrink-0">({list.cards.length})</span>
                    </>
                  )}
                </div>
                
                {editingListId !== list.id && (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-gray-600 hover:bg-gray-100 flex-shrink-0"
                      >
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => startEditingList(list.id, list.title)}>
                        <Edit2 className="h-4 w-4 mr-2" />
                        Rename list
                      </DropdownMenuItem>
                      <DropdownMenuItem 
                        className="text-red-600"
                        onClick={() => handleDeleteList(list.id)}
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Delete list
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
              </div>

              {/* Cards */}
              <ScrollArea className="flex-1 overflow-y-auto">
                <div className="space-y-2 p-3">
                  {list.cards.map((card) => (
                    <Card
                      key={card.id}
                      className="cursor-move border-gray-200 bg-white shadow-sm transition-shadow hover:shadow-md relative group"
                      draggable
                      onDragStart={() => handleCardDragStart(card, list.id)}
                      onDragEnd={handleDragEnd}
                    >
                      <CardHeader className="px-4">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2 flex-1 min-w-0">
                            <div
                              className={`w-1 h-8 ${card.color || "bg-gray-500"} rounded-full shrink-0`}
                            />
                            <CardTitle className="text-sm font-medium text-gray-900 break-words">
                              {card.title}
                            </CardTitle>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
                            onClick={() => removeCard(list.id, card.id, card.orderId)}
                            disabled={isRemoving}
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </div>
                      </CardHeader>
                      <div className="flex justify-between pr-3">
                        {(card.description || card.duration) && (
                          <CardContent className="px-4 pt-0">
                            {card.description && (
                              <p className="text-xs text-gray-600 mb-1">
                                {card.description}
                              </p>
                            )}
                            {card.duration && (
                              <p className="text-xs text-gray-500">{card.duration}</p>
                            )}
                          </CardContent>
                        )}
                        {card.orderId && <OrderDetailsDialog orderId={card.orderId} />}
                      </div>
                    </Card>
                  ))}
                  {list.cards.length === 0 && (
                    <div className="flex items-center justify-center h-20 text-gray-400 text-sm">
                      Drop tasks here
                    </div>
                  )}
                </div>
              </ScrollArea>
            </div>
          ))}

          {/* Add New List */}
          <div className="w-72 shrink-0">
            {isAddingList ? (
              <div className="rounded-lg border border-gray-300 bg-white p-3">
                <Input
                  value={newListName}
                  onChange={(e) => setNewListName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleCreateList();
                    if (e.key === 'Escape') handleCancelAddList();
                  }}
                  placeholder="Enter list name..."
                  className="mb-2"
                  autoFocus
                />
                <div className="flex gap-2">
                  <Button
                    onClick={handleCreateList}
                    disabled={!newListName.trim() || isCreating}
                    size="sm"
                    className="flex-1"
                  >
                    Add List
                  </Button>
                  <Button
                    onClick={handleCancelAddList}
                    variant="ghost"
                    size="sm"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ) : (
              <Button
                variant="ghost"
                className="w-full justify-start rounded-lg border border-dashed border-gray-300 bg-white p-4 text-gray-600 hover:border-gray-400 hover:bg-gray-50"
                onClick={handleAddList}
              >
                <Plus className="mr-2 h-4 w-4" />
                Add another list
              </Button>
            )}
          </div>
        </div>
        <ScrollBar orientation="horizontal" />
      </ScrollArea>
    </div>
  );
}