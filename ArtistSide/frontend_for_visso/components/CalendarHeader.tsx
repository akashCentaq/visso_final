// CalendarHeader.tsx
import { DAYS } from '../constants'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'

type CalendarHeaderProps = {
  currentWeekStart: Date
  onPreviousWeek: () => void
  onNextWeek: () => void
  onToday: () => void
}

export const CalendarHeader = ({ 
  currentWeekStart, 
  onPreviousWeek, 
  onNextWeek,
  onToday 
}: CalendarHeaderProps) => {
  const getWeekDates = () => {
    return DAYS.map((_, index) => {
      const date = new Date(currentWeekStart)
      date.setDate(currentWeekStart.getDate() + index)
      return date
    })
  }

  const weekDates = getWeekDates()
  const isCurrentWeek = () => {
    const today = new Date()
    const todayMonday = new Date(today)
    const dayOfWeek = today.getDay()
    todayMonday.setDate(today.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1))
    todayMonday.setHours(0, 0, 0, 0)
    return currentWeekStart.getTime() === todayMonday.getTime()
  }

  const formatMonthYear = () => {
    const firstDate = weekDates[0]
    const lastDate = weekDates[6]
    
    if (firstDate.getMonth() === lastDate.getMonth()) {
      return firstDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
    } else {
      return `${firstDate.toLocaleDateString('en-US', { month: 'short' })} - ${lastDate.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}`
    }
  }

  const isToday = (date: Date) => {
    const today = new Date()
    return date.getDate() === today.getDate() &&
           date.getMonth() === today.getMonth() &&
           date.getFullYear() === today.getFullYear()
  }

  return (
    <div className="border-b pr-4 border-gray-200 bg-white">
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200">
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={onPreviousWeek}
            className="h-8 w-8 p-0"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={onNextWeek}
            className="h-8 w-8 p-0"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
          <Button
            variant={isCurrentWeek() ? "default" : "outline"}
            size="sm"
            onClick={onToday}
            className="h-8 px-3"
          >
            Today
          </Button>
        </div>
        <div className="text-lg font-semibold text-gray-800">
          {formatMonthYear()}
        </div>
        <div className="w-32"></div>
      </div>
      
      <div className="grid grid-cols-8 bg-gray-50">
        <div className="flex justify-center items-center text-center font-medium text-sm text-gray-600 border-r border-gray-200">
          User Name
        </div>
        {DAYS.map((day, index) => {
          const date = weekDates[index]
          const today = isToday(date)
          
          return (
            <div 
              key={day} 
              className={`p-3 text-center border-r border-gray-200 last:border-r-0 ${
                today ? 'bg-blue-50' : ''
              }`}
            >
              <div className={`text-xs font-medium ${today ? 'text-blue-600' : 'text-gray-500'}`}>
                {day.slice(0, 3)}
              </div>
              <div className={`text-lg font-bold mt-1 ${
                today ? 'text-blue-600' : 'text-gray-700'
              }`}>
                {date.getDate()}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}