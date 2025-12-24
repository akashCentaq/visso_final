'use client'

import { BellIcon, CircleIcon } from 'lucide-react'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Separator } from '@/components/ui/separator'
import { 
  useGetUserNotificationsQuery, 
  useGetUnreadCountQuery,
  useMarkAsReadMutation, 
  useMarkAllAsReadMutation 
} from '@/redux/apis/notificationApi'

const getRelativeTime = (timestamp: string) => {
  const now = new Date()
  const notificationTime = new Date(timestamp)
  const diffInMs = now.getTime() - notificationTime.getTime()
  const diffInMinutes = Math.floor(diffInMs / 60000)
  const diffInHours = Math.floor(diffInMs / 3600000)
  const diffInDays = Math.floor(diffInMs / 86400000)

  if (diffInMinutes < 1) return 'Just now'
  if (diffInMinutes < 60) return `${diffInMinutes} minute${diffInMinutes > 1 ? 's' : ''}`
  if (diffInHours < 24) return `${diffInHours} hour${diffInHours > 1 ? 's' : ''}`
  return `${diffInDays} day${diffInDays > 1 ? 's' : ''}`
}

const getInitials = (title: string) => {
  return title
    .split(' ')
    .map(word => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

const PopoverNotificationsDemo = () => {
  const { data: notificationsData, isLoading } = useGetUserNotificationsQuery()
  const { data: unreadCountData } = useGetUnreadCountQuery()
  const [markAsRead] = useMarkAsReadMutation()
  const [markAllAsRead] = useMarkAllAsReadMutation()

  const notifications = notificationsData?.notifications || []
  const unreadCount = unreadCountData?.unreadCount || 0

  const handleMarkAsRead = async (id: string, isRead: boolean) => {
    if (!isRead) {
      try {
        await markAsRead(id).unwrap()
      } catch (error) {
        console.error('Failed to mark notification as read:', error)
      }
    }
  }

  const handleMarkAllAsRead = async () => {
    try {
      await markAllAsRead().unwrap()
    } catch (error) {
      console.error('Failed to mark all notifications as read:', error)
    }
  }

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant='outline' size='icon' className='relative'>
          <BellIcon />
          {unreadCount > 0 && (
            <span className='absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs text-white'>
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
          <span className='sr-only'>Notifications</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className='w-80 p-0'>
        <div className='grid'>
          <div className='flex items-center justify-between gap-2 px-4 py-2.5'>
            <span className='font-medium'>Notifications</span>
            <Button
              variant='secondary'
              className='h-7 rounded-full px-2 py-1 text-xs'
              onClick={handleMarkAllAsRead}
              disabled={unreadCount === 0}
            >
              Mark all as read
            </Button>
          </div>
          <Separator className='' />
          {isLoading ? (
            <div className='p-4 text-center text-sm text-muted-foreground'>
              Loading notifications...
            </div>
          ) : notifications.length === 0 ? (
            <div className='p-4 text-center text-sm text-muted-foreground'>
              No notifications yet
            </div>
          ) : (
            <ul className='grid gap-4 p-2 max-h-96 overflow-y-auto'>
              {notifications.map(item => (
                <li
                  key={item.id}
                  className='hover:bg-accent flex items-start gap-2 rounded-lg px-2 py-1.5 cursor-pointer'
                  onClick={() => handleMarkAsRead(item.id, item.isRead)}
                >
                  <Avatar className='rounded-lg'>
                    <AvatarFallback className='rounded-lg text-xs'>
                      {getInitials(item.title)}
                    </AvatarFallback>
                  </Avatar>
                  <div className='flex-1 space-y-1'>
                    <div className='text-sm font-medium'>{item.title}</div>
                    <p className='text-xs text-muted-foreground'>{item.message}</p>
                    <p className='text-muted-foreground text-xs'>
                      {getRelativeTime(item.createdAt)} ago
                    </p>
                  </div>
                  {!item.isRead && (
                    <CircleIcon className='fill-primary text-primary size-2 self-center' />
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </PopoverContent>
    </Popover>
  )
}

export default PopoverNotificationsDemo
