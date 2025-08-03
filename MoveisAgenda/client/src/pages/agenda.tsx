import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Sidebar from "@/components/sidebar";
import WeeklyCalendar from "@/components/weekly-calendar";
import ServiceModal from "@/components/service-modal";
import ServiceDetailsModal from "@/components/service-details-modal";
import { type ServiceWithClient } from "@shared/schema";
import { getWeekDates, formatDate } from "@/lib/date-utils";

export default function AgendaPage() {
  const [activeTab, setActiveTab] = useState("agenda");
  const [isServiceModalOpen, setIsServiceModalOpen] = useState(false);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [selectedService, setSelectedService] = useState<ServiceWithClient | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>();
  const [selectedTime, setSelectedTime] = useState<string>();

  const currentWeek = new Date();
  const weekDates = getWeekDates(currentWeek);

  const { data: weeklySummary } = useQuery({
    queryKey: ["/api/analytics/weekly-summary", formatDate(weekDates[0]), formatDate(weekDates[6])],
    queryFn: async () => {
      const response = await fetch(`/api/analytics/weekly-summary?startDate=${formatDate(weekDates[0])}&endDate=${formatDate(weekDates[6])}`);
      if (!response.ok) throw new Error("Failed to fetch summary");
      return response.json();
    },
  });

  const handleNewService = (date?: string, time?: string) => {
    setSelectedDate(date);
    setSelectedTime(time);
    setIsServiceModalOpen(true);
  };

  const handleServiceClick = (service: ServiceWithClient) => {
    setSelectedService(service);
    setIsDetailsModalOpen(true);
  };

  const handleEditService = (service: ServiceWithClient) => {
    setIsDetailsModalOpen(false);
    setSelectedService(service);
    // TODO: Implement edit functionality - can reuse ServiceModal with edit mode
    setIsServiceModalOpen(true);
  };

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    if (tab === "novo-servico") {
      handleNewService();
    }
  };

  return (
    <div className="min-h-screen flex">
      <Sidebar 
        activeTab={activeTab} 
        onTabChange={handleTabChange}
        weeklySummary={weeklySummary}
      />
      
      {activeTab === "agenda" && (
        <WeeklyCalendar 
          onNewService={handleNewService}
          onServiceClick={handleServiceClick}
        />
      )}
      
      {activeTab === "clientes" && (
        <div className="flex-1 p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Clientes</h2>
          <p className="text-gray-600">Funcionalidade de clientes será implementada</p>
        </div>
      )}
      
      {activeTab === "relatorios" && (
        <div className="flex-1 p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Relatórios</h2>
          <p className="text-gray-600">Funcionalidade de relatórios será implementada</p>
        </div>
      )}
      
      {activeTab === "configuracoes" && (
        <div className="flex-1 p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Configurações</h2>
          <p className="text-gray-600">Funcionalidade de configurações será implementada</p>
        </div>
      )}

      <ServiceModal
        isOpen={isServiceModalOpen}
        onClose={() => setIsServiceModalOpen(false)}
        selectedDate={selectedDate}
        selectedTime={selectedTime}
      />

      <ServiceDetailsModal
        isOpen={isDetailsModalOpen}
        onClose={() => setIsDetailsModalOpen(false)}
        service={selectedService}
        onEdit={handleEditService}
      />
    </div>
  );
}
