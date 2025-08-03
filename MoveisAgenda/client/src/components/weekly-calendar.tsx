import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, Download, Plus, Utensils, Bed } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { type ServiceWithClient } from "@shared/schema";
import { getWeekDates, formatDate, formatDisplayDate, formatWeekRange, getTimeSlots, isTimeInRange, WEEK_DAYS } from "@/lib/date-utils";
import { getFurnitureType, formatDuration } from "@/lib/furniture-types";

interface WeeklyCalendarProps {
  onNewService: (date?: string, time?: string) => void;
  onServiceClick: (service: ServiceWithClient) => void;
}

const SERVICE_COLORS = [
  "bg-blue-50 border-blue-200 text-blue-900",
  "bg-green-50 border-green-200 text-green-900", 
  "bg-yellow-50 border-yellow-200 text-yellow-900",
  "bg-purple-50 border-purple-200 text-purple-900",
  "bg-indigo-50 border-indigo-200 text-indigo-900",
  "bg-orange-50 border-orange-200 text-orange-900",
  "bg-pink-50 border-pink-200 text-pink-900",
  "bg-cyan-50 border-cyan-200 text-cyan-900",
  "bg-red-50 border-red-200 text-red-900",
  "bg-teal-50 border-teal-200 text-teal-900",
  "bg-lime-50 border-lime-200 text-lime-900",
  "bg-emerald-50 border-emerald-200 text-emerald-900",
];

export default function WeeklyCalendar({ onNewService, onServiceClick }: WeeklyCalendarProps) {
  const [currentWeek, setCurrentWeek] = useState(new Date());
  const weekDates = getWeekDates(currentWeek);
  const timeSlots = getTimeSlots();

  const { data: services = [], isLoading } = useQuery({
    queryKey: ["/api/services", formatDate(weekDates[0]), formatDate(weekDates[6])],
    queryFn: async () => {
      const response = await fetch(`/api/services?startDate=${formatDate(weekDates[0])}&endDate=${formatDate(weekDates[6])}`);
      if (!response.ok) throw new Error("Failed to fetch services");
      return response.json() as ServiceWithClient[];
    },
  });

  const { data: weeklySummary } = useQuery({
    queryKey: ["/api/analytics/weekly-summary", formatDate(weekDates[0]), formatDate(weekDates[6])],
    queryFn: async () => {
      const response = await fetch(`/api/analytics/weekly-summary?startDate=${formatDate(weekDates[0])}&endDate=${formatDate(weekDates[6])}`);
      if (!response.ok) throw new Error("Failed to fetch summary");
      return response.json();
    },
  });

  const navigateWeek = (direction: 'prev' | 'next') => {
    const newWeek = new Date(currentWeek);
    newWeek.setDate(currentWeek.getDate() + (direction === 'next' ? 7 : -7));
    setCurrentWeek(newWeek);
  };

  const goToToday = () => {
    setCurrentWeek(new Date());
  };

  const getServicesForTimeSlot = (date: Date, timeSlot: string) => {
    const dateStr = formatDate(date);
    return services.filter(service => 
      service.date === dateStr && 
      isTimeInRange(timeSlot, service.startTime, addMinutesToTime(service.startTime, service.estimatedDuration))
    );
  };

  const getDailySummary = (date: Date) => {
    const dateStr = formatDate(date);
    const dayServices = services.filter(service => service.date === dateStr);
    
    return {
      services: dayServices.length,
      hours: dayServices.reduce((total, service) => total + (service.estimatedDuration / 60), 0),
      revenue: dayServices.reduce((total, service) => total + parseFloat(service.price), 0),
    };
  };

  const addMinutesToTime = (timeString: string, minutes: number): string => {
    const [hours, mins] = timeString.split(':').map(Number);
    const totalMinutes = hours * 60 + mins + minutes;
    const newHours = Math.floor(totalMinutes / 60);
    const newMins = totalMinutes % 60;
    return `${newHours.toString().padStart(2, '0')}:${newMins.toString().padStart(2, '0')}`;
  };

  const getServiceColor = (index: number) => {
    return SERVICE_COLORS[index % SERVICE_COLORS.length];
  };

  const exportAgenda = () => {
    // Basic export functionality - can be enhanced
    const csvContent = services.map(service => 
      `${service.date},${service.startTime},${service.client.name},${service.furnitureType},R$ ${service.price}`
    ).join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `agenda-${formatDate(weekDates[0])}-${formatDate(weekDates[6])}.csv`;
    a.click();
  };

  if (isLoading) {
    return <div className="flex items-center justify-center h-64">Carregando agenda...</div>;
  }

  return (
    <div className="flex-1 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <h2 className="text-2xl font-bold text-gray-900">Agenda Semanal</h2>
            <div className="flex items-center space-x-2 text-sm text-gray-500">
              <span>{formatWeekRange(weekDates)}</span>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <Button variant="outline" onClick={() => navigateWeek('prev')}>
              <ChevronLeft size={16} className="mr-1" />
              Anterior
            </Button>
            <Button variant="outline" onClick={goToToday}>
              Hoje
            </Button>
            <Button variant="outline" onClick={() => navigateWeek('next')}>
              Próximo
              <ChevronRight size={16} className="ml-1" />
            </Button>
            <div className="w-px h-6 bg-gray-300"></div>
            <Button onClick={() => onNewService()}>
              <Plus size={16} className="mr-2" />
              Novo Serviço
            </Button>
            <Button variant="secondary" onClick={exportAgenda}>
              <Download size={16} className="mr-2" />
              Exportar
            </Button>
          </div>
        </div>
      </header>

      {/* Calendar */}
      <main className="flex-1 p-6 overflow-auto">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          {/* Calendar Header */}
          <div className="grid grid-cols-8 border-b border-gray-200">
            <div className="p-4 text-sm font-medium text-gray-500 bg-gray-50">Horário</div>
            {weekDates.map((date, index) => (
              <div key={index} className="p-4 text-center border-l border-gray-200">
                <div className="text-sm font-medium text-gray-900">{WEEK_DAYS[index]}</div>
                <div className="text-xs text-gray-500">{formatDisplayDate(date)}</div>
              </div>
            ))}
          </div>

          {/* Calendar Body */}
          {timeSlots.map((timeSlot, timeIndex) => {
            const isLunchTime = timeSlot === "12:00";
            
            if (isLunchTime) {
              return (
                <div key={timeSlot} className="grid grid-cols-8 border-b border-gray-100 min-h-12 bg-gray-50">
                  <div className="p-3 text-sm text-gray-500 bg-gray-100 border-r border-gray-200 flex items-center">
                    {timeSlot}
                  </div>
                  <div className="border-l border-gray-200 p-2 flex items-center justify-center text-xs text-gray-500 col-span-7">
                    <Utensils size={16} className="mr-2" />
                    Horário de Almoço
                  </div>
                </div>
              );
            }

            return (
              <div key={timeSlot} className="grid grid-cols-8 border-b border-gray-100 min-h-16">
                <div className="p-3 text-sm text-gray-500 bg-gray-50 border-r border-gray-200 flex items-center">
                  {timeSlot}
                </div>
                {weekDates.map((date, dayIndex) => {
                  const isWeekend = dayIndex === 6; // Sunday
                  const servicesInSlot = getServicesForTimeSlot(date, timeSlot);
                  
                  if (isWeekend) {
                    return (
                      <div key={dayIndex} className="border-l border-gray-200 p-2 bg-gray-50 flex items-center justify-center">
                        {dayIndex === 6 && timeSlot === "08:00" && (
                          <div className="text-center text-xs text-gray-400">
                            <Bed size={24} className="mx-auto mb-1" />
                            <p>Dia de descanso</p>
                          </div>
                        )}
                      </div>
                    );
                  }

                  return (
                    <div 
                      key={dayIndex} 
                      className="border-l border-gray-200 p-2 relative cursor-pointer hover:bg-gray-50"
                      onClick={() => onNewService(formatDate(date), timeSlot)}
                    >
                      {servicesInSlot.map((service, serviceIndex) => {
                        const furnitureType = getFurnitureType(service.furnitureType);
                        const endTime = addMinutesToTime(service.startTime, service.estimatedDuration);
                        const colorClass = getServiceColor(services.indexOf(service));
                        
                        return (
                          <div
                            key={service.id}
                            className={`${colorClass} border rounded-lg p-2 cursor-pointer hover:shadow-md transition-shadow mb-1`}
                            onClick={(e) => {
                              e.stopPropagation();
                              onServiceClick(service);
                            }}
                          >
                            <div className="text-xs font-medium">{service.client.name}</div>
                            <div className="text-xs">{furnitureType?.name || service.furnitureType}</div>
                            <div className="text-xs">{service.startTime} - {endTime}</div>
                            <div className="text-xs font-semibold">
                              R$ {parseFloat(service.price).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                            </div>
                            {service.isUrgent && (
                              <Badge variant="destructive" className="text-xs mt-1">Urgente</Badge>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>

        {/* Daily Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-7 gap-4 mt-6">
          {weekDates.map((date, index) => {
            const summary = getDailySummary(date);
            const isWeekend = index === 6;
            
            if (isWeekend) {
              return (
                <Card key={index} className="bg-gray-100 border-gray-200">
                  <CardContent className="p-4">
                    <h4 className="font-medium text-gray-500 mb-2">{WEEK_DAYS[index]}</h4>
                    <div className="text-center text-sm text-gray-400">
                      <Bed size={24} className="mx-auto mb-2" />
                      <p>Dia de descanso</p>
                    </div>
                  </CardContent>
                </Card>
              );
            }

            return (
              <Card key={index}>
                <CardContent className="p-4">
                  <h4 className="font-medium text-gray-900 mb-2">{WEEK_DAYS[index]}</h4>
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Serviços:</span>
                      <span className="font-medium">{summary.services}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Horas:</span>
                      <span className="font-medium">{summary.hours.toFixed(1)}h</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Valor:</span>
                      <span className="font-medium text-secondary">
                        R$ {summary.revenue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </main>
    </div>
  );
}
