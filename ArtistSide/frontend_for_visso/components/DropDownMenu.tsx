'use client'

import { UserIcon, SettingsIcon, BellIcon, LogOutIcon, CreditCardIcon } from 'lucide-react'
import { useRouter } from 'next/navigation'

import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { useEffect, useState } from 'react'
import ButtonGroupTooltipDemo from './NavigationMenu'
import PopoverNotificationsDemo from './notificationButton'
import { useAppDispatch } from '@/redux/hooks'
import { logout } from '@/redux/slices/authSlice'

const listItems = [
  { icon: UserIcon, property: 'Profile' },
  { icon: SettingsIcon, property: 'Settings' },
  { icon: CreditCardIcon, property: 'Billing' },
  { icon: BellIcon, property: 'Notifications' },
  { icon: LogOutIcon, property: 'Sign Out' }
]

interface User {
  id: string;
  name: string;
  email: string;
  role?: string;
}

const DropdownMenuUserMenu = () => {
  const [user, setUser] = useState<User | null>(null)
  const router = useRouter()
  const dispatch = useAppDispatch()

  useEffect(() => {
    const stored = localStorage.getItem('user')
    if (stored) setUser(JSON.parse(stored))
  }, [])

  const handleMenuItemClick = (property: string) => {
    if (property === 'Sign Out') {
      // Dispatch Redux logout action (clears state, localStorage, and cookies)
      dispatch(logout())
      // Redirect to login
      router.push('/pages/login')
    }
    // Add handlers for other menu items here
  }

  return (
    <div className='fixed top-8 right-6 z-20'>
      <div className='flex justify-between items-center gap-4'>
        <ButtonGroupTooltipDemo />
        <PopoverNotificationsDemo />
        <div className='w-50'>
          <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <div className='bg-white border flex items-center gap-2 rounded-2xl px-3 py-2 cursor-pointer'>
              <Avatar className='border-2'>
                <AvatarImage src='' alt='User' />
                <AvatarFallback className="text-xs">
                  {user ? user.name.substring(0, 2).toUpperCase() : 'SA'}
                </AvatarFallback>
              </Avatar>
              <div className='flex flex-col gap-1 text-gray-800 leading-none'>
                <span className='text-sm leading-none font-semibold'>
                  {user ? user.name : 'Sarah Williams'}
                </span>
                <span className='text-gray-600 truncate text-xs'>
                  {user ? user.role : 'ARTIST'}
                </span>
              </div>
            </div>
          </DropdownMenuTrigger>

          <DropdownMenuContent align='end' className='w-64'>
            <DropdownMenuLabel>My Account</DropdownMenuLabel>

            <DropdownMenuGroup>
              {listItems.map((item, index) => (
                <DropdownMenuItem 
                  key={index}
                  onClick={() => handleMenuItemClick(item.property)}
                >
                  <item.icon className='mr-2 h-4 w-4' />
                  <span>{item.property}</span>
                </DropdownMenuItem>
              ))}
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
        </div>
      </div>
    </div>
  )
}

export default DropdownMenuUserMenu