import { ChevronLeftIcon, Info, Loader2 } from 'lucide-react'
import { useState } from 'react'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
  DialogTrigger
} from '@/components/ui/dialog'
import { ScrollArea } from '@/components/ui/scroll-area'
import { useGetOrderByIdQuery } from '@/redux/apis/orderApi'
import { formatDistanceToNow } from 'date-fns'

interface OrderDetailsDialogProps {
  orderId: string
}

const OrderDetailsDialog = ({ orderId }: OrderDetailsDialogProps) => {
  const [isCompactOpen, setIsCompactOpen] = useState(false)
  const [isFullscreenOpen, setIsFullscreenOpen] = useState(false)

  const { data: order, isLoading, isError, error } = useGetOrderByIdQuery(orderId, {
    skip: !isCompactOpen && !isFullscreenOpen
  })

  const handleReadMore = () => {
    setIsCompactOpen(false)
    setIsFullscreenOpen(true)
  }

  const formatDate = (dateString?: string | null) => {
    if (!dateString) return 'Not set'
    try {
      const date = new Date(dateString)
      return date.toLocaleString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    } catch {
      return 'Invalid date'
    }
  }

  const getStatusBadge = (status: string) => {
    const statusColors: { [key: string]: string } = {
      pending: 'bg-yellow-100 text-yellow-800',
      'in-progress': 'bg-blue-100 text-blue-800',
      completed: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800',
      scheduled: 'bg-purple-100 text-purple-800'
    }
    return statusColors[status] || 'bg-gray-100 text-gray-800'
  }

  const renderOrderContent = (isFullscreen: boolean = false) => {
    if (isLoading) {
      return (
        <div className="flex items-center justify-center p-8">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
          <span className="ml-2">Loading order details...</span>
        </div>
      )
    }

    if (isError) {
      return (
        <div className="p-6 text-center">
          <p className="text-red-600">
            Error loading order details: {error && 'status' in error ? error.status : 'Unknown error'}
          </p>
        </div>
      )
    }

    if (!order) {
      return (
        <div className="p-6 text-center">
          <p className="text-gray-600">Order not found</p>
        </div>
      )
    }

    return (
      <div className="p-6">
        <div className="[&_strong]:text-foreground space-y-4 [&_strong]:font-semibold">
          {/* Order Basic Information */}
          <div className="space-y-2">
            <p>
              <strong>Order ID:</strong> {order.id}
            </p>
            <p>
              <strong>Title:</strong> {order.title}
            </p>
            <p>
              <strong>Status:</strong>{' '}
              <span className={`inline-block px-2 py-1 rounded-full text-xs font-semibold ${getStatusBadge(order.status)}`}>
                {order.status}
              </span>
            </p>
            {order.tag && (
              <p>
                <strong>Tag:</strong>{' '}
                <span className="inline-block px-2 py-1 bg-gray-100 text-gray-800 rounded text-sm">
                  {order.tag}
                </span>
              </p>
            )}
          </div>

          {/* Description */}
          <div className="space-y-1">
            <p>
              <strong>Description:</strong>
            </p>
            <p className="text-gray-700 whitespace-pre-wrap">{order.description}</p>
          </div>

          {/* Client Information */}
          <div className="space-y-1">
            <p>
              <strong>Client Information:</strong>
            </p>
            {order.client ? (
              <div className="pl-4 space-y-1">
                <p>Name: {order.client.name}</p>
                <p>Email: {order.client.email}</p>
                {order.client.role && <p>Role: {order.client.role}</p>}
              </div>
            ) : (
              <p className="text-gray-500">No client information available</p>
            )}
          </div>

          {/* Artist Information */}
          <div className="space-y-1">
            <p>
              <strong>Artist Information:</strong>
            </p>
            {order.artist ? (
              <div className="pl-4 space-y-1">
                <p>Name: {order.artist.name}</p>
                <p>Email: {order.artist.email}</p>
                {order.artist.role && <p>Role: {order.artist.role}</p>}
              </div>
            ) : (
              <p className="text-gray-500">No artist assigned</p>
            )}
          </div>

          {/* List Information */}
          {order.list && (
            <div className="space-y-1">
              <p>
                <strong>List:</strong>
              </p>
              <div className="pl-4 space-y-1">
                <p>Name: {order.list.name}</p>
                <p>List ID: {order.list.id}</p>
              </div>
            </div>
          )}

          {/* Scheduling Information */}
          <div className="space-y-1">
            <p>
              <strong>Scheduling:</strong>
            </p>
            <div className="pl-4 space-y-1">
              <p>
                Scheduled: {' '}
                <span className={order.scheduled ? 'text-green-600' : 'text-gray-500'}>
                  {order.scheduled ? 'Yes' : 'No'}
                </span>
              </p>
              {order.scheduled && (
                <>
                  <p>Scheduled Start: {formatDate(order.scheduledStartTime)}</p>
                  <p>Scheduled End: {formatDate(order.scheduledEndTime)}</p>
                </>
              )}
              <p>
                In List: {' '}
                <span className={order.inList ? 'text-green-600' : 'text-gray-500'}>
                  {order.inList ? 'Yes' : 'No'}
                </span>
              </p>
            </div>
          </div>

          {/* Time Tracking */}
          <div className="space-y-1">
            <p>
              <strong>Time Tracking:</strong>
            </p>
            <div className="pl-4 space-y-1">
              <p>Start Time: {formatDate(order.startTime)}</p>
              <p>End Time: {formatDate(order.endTime)}</p>
            </div>
          </div>

          {/* Timestamps */}
          <div className="space-y-1">
            <p>
              <strong>Record Information:</strong>
            </p>
            <div className="pl-4 space-y-1">
              <p>Created: {formatDate(order.createdAt)}</p>
              <p className="text-sm text-gray-600">
                ({formatDistanceToNow(new Date(order.createdAt), { addSuffix: true })})
              </p>
              <p>Last Updated: {formatDate(order.updatedAt)}</p>
              <p className="text-sm text-gray-600">
                ({formatDistanceToNow(new Date(order.updatedAt), { addSuffix: true })})
              </p>
            </div>
          </div>

          {/* Additional Details for Fullscreen */}
          {isFullscreen && (
            <div className="space-y-1 border-t pt-4">
              <p>
                <strong>All Order Properties:</strong>
              </p>
              <div className="pl-4 space-y-1">
                <p>Client ID: {order.clientId}</p>
                <p>Artist ID: {order.artistId || 'Not assigned'}</p>
                <p>List ID: {order.listId || 'Not in any list'}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <>
      {/* Compact Dialog with Sticky Header & Footer */}
      <Dialog open={isCompactOpen} onOpenChange={setIsCompactOpen}>
        <DialogTrigger asChild>
          <button className="text-sm text-blue-600 flex justify-between gap-1 items-center hover:text-blue-800 hover:underline transition-colors cursor-pointer">
            <Info className="h-3 w-3" /> Details
          </button>
        </DialogTrigger>
        <DialogContent className="flex max-h-[min(600px,80vh)] flex-col gap-0 p-0 sm:max-w-md">
          <DialogTitle className="border-b px-6 py-4">Order Details</DialogTitle>
          <ScrollArea className="flex max-h-full flex-col overflow-hidden">
            <DialogDescription asChild>
              <div>{renderOrderContent()}</div>
            </DialogDescription>
          </ScrollArea>
          <DialogFooter className="flex-row items-center justify-end border-t px-6 py-4">
            <DialogClose asChild>
              <Button variant="outline">
                <ChevronLeftIcon />
                Back
              </Button>
            </DialogClose>
            <Button type="button" onClick={handleReadMore} disabled={isLoading || isError}>
              Read More
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Fullscreen Dialog with Sticky Header & Footer */}
      <Dialog open={isFullscreenOpen} onOpenChange={setIsFullscreenOpen}>
        <DialogContent className="mb-8 flex h-[calc(100vh-2rem)] min-w-[calc(100vw-2rem)] flex-col gap-0 p-0">
          <DialogTitle className="border-b px-6 py-4">Order Details (Full View)</DialogTitle>
          <ScrollArea className="flex max-h-full flex-col overflow-hidden">
            <DialogDescription asChild>
              <div>{renderOrderContent(true)}</div>
            </DialogDescription>
          </ScrollArea>
          <DialogFooter className="flex-row items-center justify-end border-t px-6 py-4">
            <DialogClose asChild>
              <Button variant="outline">
                <ChevronLeftIcon />
                Back
              </Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}

export default OrderDetailsDialog